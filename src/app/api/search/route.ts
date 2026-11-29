import type { NextRequest } from "next/server"
import { apiError, apiRateLimited, apiSuccess } from "@/lib/apiResponse"
import { checkRateLimit, getClientIp } from "@/lib/rateLimit"
import { searchContent } from "@/services/searchService"

export async function GET(request: NextRequest) {
	const ip = getClientIp(request.headers)
	const rateLimit = checkRateLimit(`search:${ip}`, { windowMs: 10_000, limit: 20 })
	if (!rateLimit.allowed) return apiRateLimited(Math.max(1, Math.ceil((rateLimit.resetAt - Date.now()) / 1000)))

	const query = (request.nextUrl.searchParams.get("q") ?? "").trim()
	if (query.length > 120) return apiError("Search query must be 120 characters or fewer.", 400)
	if (query.length < 2) return apiSuccess({ items: [] })

	const requestedPageSize = Number(request.nextUrl.searchParams.get("pageSize") ?? "6")
	const pageSize = Number.isFinite(requestedPageSize)
		? Math.min(20, Math.max(1, Math.floor(requestedPageSize)))
		: 6
	const result = await searchContent({ query, type: "all", page: 1, pageSize })

	const items = [
		...result.articles.map((a) => ({ type: "article", title: a.title, href: `/articles/${a.slug}` })),
		...result.tools.map((t) => ({ type: "tool", title: t.name, href: `/tools/${t.slug}` })),
		...result.categories.map((c) => ({ type: "category", title: c.name, href: `/${c.slug}` })),
	].slice(0, pageSize)

	return apiSuccess({ items })
}
