import { prisma } from "@/lib/prisma"
import { Prisma } from "@prisma/client"
import type { ArticleCardData } from "@/types/content"
import { canonicalArticleRedirectSlugs } from "@/lib/articleRedirects"
import { isArticleIndexable } from "@/lib/editorialIndexPolicy"

type ArticleStatus = NonNullable<Prisma.ArticleWhereInput["status"]>

/**
 * Repository layer: the ONLY place that talks to Prisma for articles.
 * Services and API routes call these functions instead of prisma.article.* directly.
 */


const articleWithRelations = {
	author: true,
	category: true,
	tags: {
		include: {
			tag: true,
		},
	},
} satisfies Prisma.ArticleInclude

const articleForReadingInclude = {
	...articleWithRelations,
	revisions: {
		orderBy: { createdAt: "desc" },
		take: 1,
		select: { createdAt: true },
	},
	relatedTools: {
		select: {
			tool: {
				select: {
					slug: true,
					name: true,
				},
			},
		},
	},
} satisfies Prisma.ArticleInclude

export type ArticleWithRelations = Prisma.ArticleGetPayload<{
	include: typeof articleWithRelations
}>

export type ArticleForReading = Prisma.ArticleGetPayload<{
	include: typeof articleForReadingInclude
}>

const relatedArticleSelect = {
	id: true,
	slug: true,
	title: true,
	excerpt: true,
	heroImage: true,
	readingTime: true,
	publishedAt: true,
	categoryId: true,
	author: { select: { name: true, slug: true } },
	category: { select: { name: true, slug: true } },
	tags: { select: { tagId: true } },
	content: true,
} satisfies Prisma.ArticleSelect

type RelatedArticleCandidate = Prisma.ArticleGetPayload<{
	select: typeof relatedArticleSelect
}>

export async function findPublishedArticleBySlug(
	slug: string
): Promise<ArticleWithRelations | null> {
	return prisma.article.findFirst({
		where: {
			slug,
			status: "PUBLISHED",
		},
		include: articleWithRelations,
	})
}

export async function findPublishedArticleForReadingBySlug(
	slug: string
): Promise<ArticleForReading | null> {
	return prisma.article.findFirst({
		where: {
			slug,
			status: "PUBLISHED",
		},
		include: articleForReadingInclude,
	})
}

export async function findArticleByIdOrSlug(
	idOrSlug: string
): Promise<ArticleWithRelations | null> {
	return prisma.article.findFirst({
		where: {
			OR: [
				{ id: idOrSlug },
				{ slug: idOrSlug },
			],
		},
		include: articleWithRelations,
	})
}

export type ListArticlesFilter = {
	status?: ArticleStatus
	categorySlug?: string
	tagSlug?: string
	authorSlug?: string
	authorId?: string
	featured?: boolean
	trending?: boolean
	search?: string
	page?: number
	pageSize?: number
}

export async function listArticles(
	filter: ListArticlesFilter
): Promise<{
	items: ArticleWithRelations[]
	total: number
	page: number
	pageSize: number
}> {
	const requestedPage = Number.isFinite(filter.page)
		? Math.max(1, Math.floor(filter.page ?? 1))
		: 1
	const pageSize = Math.min(
		50,
		Math.max(1, filter.pageSize ?? 12)
	)

	const isPublicPublishedQuery = (filter.status ?? "PUBLISHED") === "PUBLISHED"
	const where: Prisma.ArticleWhereInput = {
		status: filter.status ?? "PUBLISHED",
		...(isPublicPublishedQuery
			? { slug: { notIn: canonicalArticleRedirectSlugs } }
			: {}),
	}

	if (filter.categorySlug) {
		where.category = { slug: filter.categorySlug }
	}
	if (filter.tagSlug) {
		where.tags = { some: { tag: { slug: filter.tagSlug } } }
	}
	if (filter.authorSlug) {
		where.author = { slug: filter.authorSlug }
	}
	if (filter.authorId) {
		where.authorId = filter.authorId
	}
	if (filter.featured !== undefined) {
		where.featured = filter.featured
	}
	if (filter.trending !== undefined) {
		where.trending = filter.trending
	}
	if (filter.search) {
		where.OR = [
			{ title: { contains: filter.search, mode: "insensitive" } },
			{ excerpt: { contains: filter.search, mode: "insensitive" } },
		]
	}

	if (isPublicPublishedQuery) {
		// Only substantive published guides appear in public grids and archives.
		// The production article set is intentionally bounded and filtered before
		// pagination so archive totals and page counts remain correct.
		const candidates = await prisma.article.findMany({
			where,
			include: articleWithRelations,
			orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
		})
		const eligible = candidates.filter((article) =>
			isArticleIndexable(article.content),
		)
		const total = eligible.length
		const totalPages = Math.max(1, Math.ceil(total / pageSize))
		const page = Math.min(requestedPage, totalPages)
		const items = eligible.slice((page - 1) * pageSize, page * pageSize)

		return { items, total, page, pageSize }
	}

	const total = await prisma.article.count({ where })
	const totalPages = Math.max(1, Math.ceil(total / pageSize))
	const page = Math.min(requestedPage, totalPages)
	const items = await prisma.article.findMany({
		where,
		include: articleWithRelations,
		orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
		skip: (page - 1) * pageSize,
		take: pageSize,
	})

	return { items, total, page, pageSize }
}

export async function listRelatedTools(
	articleId: string,
): Promise<Array<{ slug: string; name: string; description: string }>> {
	const relations = await prisma.articleTool.findMany({
		where: { articleId },
		select: {
			tool: {
				select: {
					slug: true,
					name: true,
					description: true,
				},
			},
		},
	})

	return relations.map(({ tool }) => tool)
}

export async function listRelatedArticles(
	article: ArticleWithRelations,
	limit: number
): Promise<ArticleCardData[]> {
	const safeLimit = Math.max(1, Math.min(12, limit))
	const tagIds = article.tags.map(({ tagId }) => tagId)

	// Fetch only card fields for the bounded candidate pool. The article body
	// and full tag records are not needed to rank or render related cards.
	const candidates: RelatedArticleCandidate[] = await prisma.article.findMany({
		where: {
			status: "PUBLISHED",
			slug: { notIn: canonicalArticleRedirectSlugs },
			id: { not: article.id },
			OR: [
				{ categoryId: article.categoryId },
				...(tagIds.length > 0
					? [{ tags: { some: { tagId: { in: tagIds } } } }]
					: []),
			],
		},
		select: relatedArticleSelect,
		orderBy: { publishedAt: "desc" },
		take: Math.max(30, safeLimit * 10),
	})

	const currentTagIds = new Set(tagIds)

	return candidates
		.filter((candidate) => isArticleIndexable(candidate.content))
		.map((candidate) => {
			const sharedTags = candidate.tags.reduce(
				(count, relation) =>
					count + (currentTagIds.has(relation.tagId) ? 1 : 0),
				0,
			)
			const sameCategory = candidate.categoryId === article.categoryId
			return {
				candidate,
				score: sharedTags * 5 + (sameCategory ? 2 : 0),
			}
		})
		.sort((a, b) => {
			if (b.score !== a.score) return b.score - a.score
			return (
				(b.candidate.publishedAt?.getTime() ?? 0) -
				(a.candidate.publishedAt?.getTime() ?? 0)
			)
		})
		.slice(0, safeLimit)
		.map(({ candidate }) => ({
			slug: candidate.slug,
			title: candidate.title,
			excerpt: candidate.excerpt,
			heroImage: candidate.heroImage,
			readingTime: candidate.readingTime,
			publishedAt: candidate.publishedAt,
			author: candidate.author,
			category: candidate.category,
		}))
}

export async function createArticle(
	data: Prisma.ArticleCreateInput
): Promise<ArticleWithRelations> {
	return prisma.article.create({
		data,
		include: articleWithRelations,
	})
}

export async function updateArticle(
	id: string,
	data: Prisma.ArticleUncheckedUpdateInput
): Promise<ArticleWithRelations> {
	return prisma.article.update({
		where: {
			id,
		},
		data,
		include: articleWithRelations,
	})
}

export async function deleteArticle(id: string) {
	return prisma.article.delete({
		where: {
			id,
		},
	})
}

export async function createRevisionSnapshot(
	articleId: string,
	editedBy: string | null
) {
	const article = await prisma.article.findUniqueOrThrow({
		where: {
			id: articleId,
		},
	})

	return prisma.revision.create({
		data: {
			articleId,
			title: article.title,
			excerpt: article.excerpt,
			content: article.content,
			editedBy,
		},
	})
}

export async function listAllSlugs(): Promise<string[]> {
	const rows = await prisma.article.findMany({
		where: {
			status: "PUBLISHED",
		},
		select: {
			slug: true,
		},
	})

	return rows.map((row) => row.slug)
}