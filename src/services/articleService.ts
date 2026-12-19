import { Prisma } from "@prisma/client"
import * as articleRepo from "@/repositories/articleRepository"
import { computeReadingTimeMinutes, slugify } from "@/lib/utils"
import { track } from "@/lib/analytics"
import { notifyWebSubHub } from "@/lib/websub"
import type { ArticleCardData } from "@/types/content"

type ArticleStatus = NonNullable<
	Prisma.ArticleCreateInput["status"]
>

export type CreateArticleInput = {
	title: string
	slug?: string
	excerpt: string
	content: string
	heroImage?: string | null
	authorId: string
	categoryId: string
	tagIds?: string[]
	status?: ArticleStatus
	featured?: boolean
	trending?: boolean
	seoTitle?: string | null
	seoDescription?: string | null
	canonicalUrl?: string | null
}

export async function getArticleForReading(slug: string) {
	const article =
		await articleRepo.findPublishedArticleForReadingBySlug(slug)

	if (!article) {
		return null
	}

	void track({
		name: "article_view",
		articleId: article.id,
		path: `/articles/${slug}`,
	})

	return article
}

/** Fetch article data for metadata without recording a page-view event. */
export async function getArticleForMetadata(slug: string) {
	return articleRepo.findPublishedArticleBySlug(slug)
}

export function getRelatedToolsForArticle(articleId: string) {
	return articleRepo.listRelatedTools(articleId)
}

export async function getRelatedArticles(
	slug: string,
	limit = 3,
) {
	const article =
		await articleRepo.findPublishedArticleBySlug(slug)

	if (!article) {
		return []
	}

	return articleRepo.listRelatedArticles(article, limit)
}

/** Reuse the article already loaded by the page instead of querying it again. */
export function getRelatedArticlesForArticle(
	article: articleRepo.ArticleWithRelations,
	limit = 3,
) {
	return articleRepo.listRelatedArticles(article, limit)
}

export async function listArticlesForCategory(
	categorySlug: string,
	page = 1,
	pageSize = 12,
) {
	return articleRepo.listArticles({
		categorySlug,
		page,
		pageSize,
	})
}

export async function listTrendingArticles(limit = 5) {
	const { items } = await articleRepo.listArticles({
		trending: true,
		pageSize: limit,
	})

	if (items.length > 0) {
		return items
	}

	const fallback = await articleRepo.listArticles({
		pageSize: limit,
	})

	return fallback.items
}

export async function getFeaturedArticle(
	categorySlug?: string,
) {
	const { items } = await articleRepo.listArticles({
		featured: true,
		categorySlug,
		pageSize: 1,
	})

	if (items[0]) {
		return items[0]
	}

	const fallback = await articleRepo.listArticles({
		categorySlug,
		pageSize: 1,
	})

	return fallback.items[0] ?? null
}

export async function listArticlesForIndex(page = 1, pageSize = 24) {
	return articleRepo.listArticles({ page, pageSize })
}

export async function listLatestArticles(limit = 8) {
	const { items } = await articleRepo.listArticles({
		pageSize: limit,
	})

	return items
}

export async function createArticle(
	input: CreateArticleInput,
) {
	const status = input.status ?? "DRAFT"

	const article = await articleRepo.createArticle({
		title: input.title,
		slug: input.slug
			? slugify(input.slug)
			: slugify(input.title),
		excerpt: input.excerpt,
		content: input.content,
		heroImage: input.heroImage ?? null,

		author: {
			connect: {
				id: input.authorId,
			},
		},

		category: {
			connect: {
				id: input.categoryId,
			},
		},

		status,
		featured: input.featured ?? false,
		trending: input.trending ?? false,
		readingTime: computeReadingTimeMinutes(input.content),

		seoTitle: input.seoTitle ?? null,
		seoDescription: input.seoDescription ?? null,
		canonicalUrl: input.canonicalUrl ?? null,

		tags: input.tagIds
			? {
					create: input.tagIds.map((tagId) => ({
						tag: {
							connect: {
								id: tagId,
							},
						},
					})),
				}
			: undefined,
	})

	if (article.status === "PUBLISHED") {
		await notifyWebSubHub()
	}

	return article
}

export type UpdateArticleInput =
	Partial<CreateArticleInput> & {
		editedBy?: string | null
	}

export async function updateArticle(
	id: string,
	input: UpdateArticleInput,
) {
	await articleRepo.createRevisionSnapshot(
		id,
		input.editedBy ?? null,
	)

	const data: Prisma.ArticleUncheckedUpdateInput = {}

	if (input.title !== undefined) {
		data.title = input.title
	}

	if (input.slug !== undefined) {
		data.slug = slugify(input.slug)
	}

	if (input.excerpt !== undefined) {
		data.excerpt = input.excerpt
	}

	if (input.content !== undefined) {
		data.content = input.content
		data.readingTime =
			computeReadingTimeMinutes(input.content)
	}

	if (input.heroImage !== undefined) {
		data.heroImage = input.heroImage
	}

	if (input.authorId !== undefined) {
		data.authorId = input.authorId
	}

	if (input.categoryId !== undefined) {
		data.categoryId = input.categoryId
	}

	if (input.featured !== undefined) {
		data.featured = input.featured
	}

	if (input.trending !== undefined) {
		data.trending = input.trending
	}

	if (input.seoTitle !== undefined) {
		data.seoTitle = input.seoTitle
	}

	if (input.seoDescription !== undefined) {
		data.seoDescription = input.seoDescription
	}

	if (input.canonicalUrl !== undefined) {
		data.canonicalUrl = input.canonicalUrl
	}

	if (input.status !== undefined) {
		data.status = input.status

		if (input.status === "PUBLISHED") {
			data.publishedAt = new Date()
		} else {
			data.publishedAt = null
		}
	}

	const article = await articleRepo.updateArticle(id, data)
	const contentChanged =
		input.title !== undefined ||
		input.slug !== undefined ||
		input.excerpt !== undefined ||
		input.content !== undefined
	const publicationStateChanged = input.status !== undefined

	if (
		article.status === "PUBLISHED" &&
		(contentChanged || publicationStateChanged)
	) {
		await notifyWebSubHub()
	} else if (publicationStateChanged && input.status !== "PUBLISHED") {
		// Unpublishing or archiving an article also changes the public feed.
		await notifyWebSubHub()
	}

	return article
}

export function toArticleCardData(
	article: articleRepo.ArticleWithRelations,
): ArticleCardData {
	return {
		slug: article.slug,
		title: article.title,
		excerpt: article.excerpt,
		heroImage: article.heroImage,
		readingTime: article.readingTime,
		publishedAt: article.publishedAt,

		author: {
			name: article.author.name,
			slug: article.author.slug,
		},

		category: {
			name: article.category.name,
			slug: article.category.slug,
		},
	}
}

export async function deleteArticle(id: string) {
	const article = await articleRepo.deleteArticle(id)
	if (article.status === "PUBLISHED") {
		await notifyWebSubHub()
	}
	return article
}
