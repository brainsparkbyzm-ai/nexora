import type { MetadataRoute } from "next"

import { siteConfig } from "@/config/site"
import { prisma } from "@/lib/prisma"
import { canonicalArticleRedirectSlugs } from "@/lib/articleRedirects"
import { isArticleIndexable } from "@/lib/editorialIndexPolicy"

// Refresh database-backed URLs after content is seeded or published.
export const revalidate = 300

function latestDate(dates: Array<Date | null | undefined>): Date | undefined {
	const timestamps = dates
		.filter((date): date is Date => date instanceof Date)
		.map((date) => date.getTime())

	return timestamps.length > 0
		? new Date(Math.max(...timestamps))
		: undefined
}

/**
 * Include only URLs backed by real public records. Category and author
 * archives with no published articles are excluded to avoid thin/empty URLs.
 * Search, admin, API and other parameterized utility pages are not listed.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const publishedArticleFilter = {
		status: "PUBLISHED" as const,
		slug: { notIn: [...canonicalArticleRedirectSlugs] },
	}

	const [articles, tools, comparisons, categories, authors] = await Promise.all([
		prisma.article.findMany({
			where: publishedArticleFilter,
				select: { slug: true, content: true, updatedAt: true, categoryId: true, authorId: true },
			orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
		}),
		prisma.tool.findMany({
			where: { slug: { not: "zapier-premium" } },
			select: { slug: true, updatedAt: true },
			orderBy: [{ name: "asc" }, { id: "asc" }],
		}),
		prisma.comparison.findMany({
			select: { slug: true, updatedAt: true },
		}),
		prisma.category.findMany({
			where: { articles: { some: publishedArticleFilter } },
			select: { id: true, slug: true, updatedAt: true },
		}),
		prisma.author.findMany({
			where: { articles: { some: publishedArticleFilter } },
			select: { id: true, slug: true, updatedAt: true },
		}),
	])

	const indexableArticles = articles.filter((article) =>
		!canonicalArticleRedirectSlugs.includes(article.slug as (typeof canonicalArticleRedirectSlugs)[number]) &&
		isArticleIndexable(article.content),
	)
	const latestArticleUpdate = latestDate(indexableArticles.map((article) => article.updatedAt))
	const latestToolUpdate = latestDate(tools.map((tool) => tool.updatedAt))
	const latestComparisonUpdate = latestDate(comparisons.map((comparison) => comparison.updatedAt))
	const latestDirectoryArticleUpdate = latestDate(indexableArticles.slice(0, 24).map((article) => article.updatedAt))
	const latestDirectoryToolUpdate = latestDate(tools.slice(0, 24).map((tool) => tool.updatedAt))
	// These archive pages received substantive navigation/content improvements in this production revision.
	// Keep their sitemap dates aligned with that real page-source update as well as newer database content.
	const archiveMarkupLastModified = new Date("2026-12-19T16:46:49.000Z")

	const staticRoutes: MetadataRoute.Sitemap = [
		{ url: siteConfig.url, lastModified: latestDate([latestArticleUpdate, latestToolUpdate, latestComparisonUpdate]), changeFrequency: "daily", priority: 1 },
		{ url: new URL("/tools", siteConfig.url).toString(), lastModified: latestDate([latestDirectoryToolUpdate, archiveMarkupLastModified]), changeFrequency: "daily", priority: 0.8 },
		{ url: new URL("/compare", siteConfig.url).toString(), lastModified: latestComparisonUpdate, changeFrequency: "weekly", priority: 0.7 },
		{ url: new URL("/ai-agent-builders", siteConfig.url).toString(), changeFrequency: "weekly", priority: 0.85 },
		{ url: new URL("/articles", siteConfig.url).toString(), lastModified: latestDate([latestDirectoryArticleUpdate, archiveMarkupLastModified]), changeFrequency: "daily", priority: 0.8 },
		{ url: new URL("/about", siteConfig.url).toString(), lastModified: new Date("2026-12-20T00:00:00.000Z"), changeFrequency: "yearly", priority: 0.3 },
		{ url: new URL("/affiliate-disclosure", siteConfig.url).toString(), changeFrequency: "yearly", priority: 0.2 },
		{ url: new URL("/editorial-policy", siteConfig.url).toString(), lastModified: new Date("2026-12-20T00:00:00.000Z"), changeFrequency: "yearly", priority: 0.2 },
		{ url: new URL("/news", siteConfig.url).toString(), lastModified: new Date("2026-12-20"), changeFrequency: "daily", priority: 0.7 },
		{ url: new URL("/news/anthropic-next-opus-pretraining-safeguards", siteConfig.url).toString(), lastModified: new Date("2026-12-20"), changeFrequency: "monthly", priority: 0.65 },
		// Legal policy and newsletter utility pages remain linked for visitors but are intentionally not sitemap/index candidates.
	]

	// Legacy category slugs permanently redirect to their current canonical routes.
	// Keep redirect-only URLs out of the sitemap so crawlers see final destinations.
	const legacyRedirectCategorySlugs = new Set([
		"ai-agents",
		"ai-tools",
		"guides",
		"productivity",
		"reviews",
	])

	const categoryRoutes: MetadataRoute.Sitemap = categories
		.filter((category) =>
			!legacyRedirectCategorySlugs.has(category.slug) &&
			indexableArticles.some((article) => article.categoryId === category.id),
		)
		.map((category) => ({
		url: new URL(`/${category.slug}`, siteConfig.url).toString(),
		lastModified: latestDate([
			category.updatedAt,
			...indexableArticles
				.filter((article) => article.categoryId === category.id)
				.slice(0, 12)
				.map((article) => article.updatedAt),
		]),
		changeFrequency: "weekly",
		priority: 0.7,
	}))

	// Redirect-only article URLs are not advertised.
	const articleRoutes: MetadataRoute.Sitemap = indexableArticles
		.map((article) => ({
		url: new URL(`/articles/${article.slug}`, siteConfig.url).toString(),
		lastModified: article.updatedAt,
		changeFrequency: "weekly",
		priority: 0.6,
	}))

	const toolRoutes: MetadataRoute.Sitemap = tools.map((tool) => ({
		url: new URL(`/tools/${tool.slug}`, siteConfig.url).toString(),
		lastModified: tool.updatedAt,
		changeFrequency: "weekly",
		priority: 0.6,
	}))

	const comparisonRoutes: MetadataRoute.Sitemap = comparisons.map((comparison) => ({
		url: new URL(`/compare/${comparison.slug}`, siteConfig.url).toString(),
		lastModified: comparison.updatedAt,
		changeFrequency: "monthly",
		priority: 0.5,
	}))

	const authorRoutes: MetadataRoute.Sitemap = authors.map((author) => ({
		url: new URL(`/authors/${author.slug}`, siteConfig.url).toString(),
		lastModified: latestDate([
			author.updatedAt,
			...indexableArticles
				.filter((article) => article.authorId === author.id)
				.slice(0, 12)
				.map((article) => article.updatedAt),
		]),
		changeFrequency: "monthly",
		priority: 0.4,
	}))

	const routes = [
		...staticRoutes,
		...categoryRoutes,
		...articleRoutes,
		...toolRoutes,
		...comparisonRoutes,
		...authorRoutes,
	]

	// A category slug can overlap a static route. Emit each canonical URL once.
	return [...new Map(routes.map((route) => [route.url, route])).values()]
}
