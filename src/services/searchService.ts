import { prisma } from "@/lib/prisma"
import { ArticleStatus, Prisma, type Category } from "@prisma/client"
import { track } from "@/lib/analytics"
import type { ArticleCardData, ToolCardData } from "@/types/content"

/**
 * Site-wide search across published articles, tools, categories, and reviews.
 * Counts are queried independently from the paginated result rows so the
 * pagination UI reflects the actual number of matching records.
 */
export type SearchResultType = "all" | "article" | "tool" | "category" | "review"

export type SearchFilters = {
	query: string
	type?: SearchResultType
	categorySlug?: string
	page?: number
	pageSize?: number
}

export type SearchResult = {
	articles: ArticleCardData[]
	tools: ToolCardData[]
	categories: Category[]
	totalCount: number
	page: number
	pageSize: number
}

export async function searchContent(filters: SearchFilters): Promise<SearchResult> {
	const page = Math.max(1, Math.floor(filters.page ?? 1))
	const pageSize = Math.min(50, Math.max(1, Math.floor(filters.pageSize ?? 10)))
	const q = filters.query.trim()
	const type = filters.type ?? "all"

	if (!q) return { articles: [], tools: [], categories: [], totalCount: 0, page, pageSize }

	const wantsArticles = type === "all" || type === "article"
	const wantsTools = type === "all" || type === "tool" || type === "review"
	const wantsCategories = type === "all" || type === "category"

	const articleWhere: Prisma.ArticleWhereInput = {
		status: ArticleStatus.PUBLISHED,
		...(filters.categorySlug ? { category: { slug: filters.categorySlug } } : {}),
		OR: [
			{ title: { contains: q, mode: "insensitive" } },
			{ excerpt: { contains: q, mode: "insensitive" } },
		],
	}

	const toolConditions: Prisma.ToolWhereInput[] = [
		{ name: { contains: q, mode: "insensitive" } },
		{ description: { contains: q, mode: "insensitive" } },
	]
	if (type === "review") {
		toolConditions.push({ review: { summary: { contains: q, mode: "insensitive" } } })
	}
	const toolWhere: Prisma.ToolWhereInput = {
		...(type === "review" ? { review: { isNot: null } } : {}),
		OR: toolConditions,
	}
	const categoryWhere: Prisma.CategoryWhereInput = {
		name: { contains: q, mode: "insensitive" },
	}

	const [articles, tools, categories, articleCount, toolCount, categoryCount] = await Promise.all([
		wantsArticles
			? prisma.article.findMany({
					where: articleWhere,
					include: { author: true, category: true },
					take: pageSize,
					skip: (page - 1) * pageSize,
					orderBy: { publishedAt: "desc" },
				})
			: Promise.resolve([]),
		wantsTools
			? prisma.tool.findMany({
					where: toolWhere,
					include: { category: true },
					take: pageSize,
					skip: (page - 1) * pageSize,
					orderBy: { name: "asc" },
				})
			: Promise.resolve([]),
		wantsCategories
			? prisma.category.findMany({
					where: categoryWhere,
					take: pageSize,
					orderBy: { name: "asc" },
				})
			: Promise.resolve([]),
		wantsArticles ? prisma.article.count({ where: articleWhere }) : Promise.resolve(0),
		wantsTools ? prisma.tool.count({ where: toolWhere }) : Promise.resolve(0),
		wantsCategories ? prisma.category.count({ where: categoryWhere }) : Promise.resolve(0),
	])

	const totalCount = articleCount + toolCount + categoryCount
	void track({ name: "search", query: q, resultCount: totalCount })

	return { articles, tools, categories, totalCount, page, pageSize }
}

export const POPULAR_SEARCHES = [
	"best AI agents",
	"ChatGPT vs Claude",
	"AI automation workflows",
	"AI productivity tools",
	"multi-agent systems",
]
