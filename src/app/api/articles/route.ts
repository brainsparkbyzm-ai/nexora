import type { NextRequest } from "next/server"
import { apiError, apiSuccess } from "@/lib/apiResponse"
import { enforceRequestRateLimit } from "@/lib/requestRateLimit"
import { requireRole } from "@/lib/auth"
import { listArticles } from "@/repositories/articleRepository"
import {
	createArticle,
	type CreateArticleInput,
} from "@/services/articleService"

const allowedStatuses = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const

export async function GET(request: NextRequest) {
	const limited = enforceRequestRateLimit(request, "api-articles", { windowMs: 60_000, limit: 30 })
	if (limited) return limited

	const params = request.nextUrl.searchParams
	const requestedStatus = params.get("status")
	let status: (typeof allowedStatuses)[number] = "PUBLISHED"

	if (requestedStatus !== null) {
		if (!allowedStatuses.includes(requestedStatus as (typeof allowedStatuses)[number])) {
			return apiError("Invalid article status.", 400)
		}

		if (requestedStatus !== "PUBLISHED") {
			const session = await requireRole("ADMIN")
			if (!session) {
				return apiError("Unauthorized. Admin role is required to view non-public articles.", 401)
			}
		}

		status = requestedStatus as (typeof allowedStatuses)[number]
	}

	const requestedPage = Number(params.get("page") ?? "1")
	const requestedPageSize = Number(params.get("pageSize") ?? "20")
	const page = Number.isFinite(requestedPage) ? Math.min(1000, Math.max(1, Math.floor(requestedPage))) : 1
	const pageSize = Number.isFinite(requestedPageSize) ? Math.min(50, Math.max(1, Math.floor(requestedPageSize))) : 20

	const result = await listArticles({
		status,
		categorySlug: params.get("category")?.slice(0, 100) ?? undefined,
		page,
		pageSize,
	})

	return apiSuccess(result)
}

export async function POST(request: NextRequest) {
	const session = await requireRole("ADMIN")

	if (!session) {
		return apiError("Unauthorized. Admin role is required.", 401)
	}

	let body: unknown

	try {
		body = await request.json()
	} catch {
		return apiError("Invalid JSON body.")
	}

	try {
		if (!body || typeof body !== "object" || Array.isArray(body)) {
			return apiError("Invalid article payload.")
		}

		const article = await createArticle(body as CreateArticleInput)
		return apiSuccess(article, 201)
	} catch (error) {
		return apiError(error instanceof Error ? error.message : "Failed to create article.", 422)
	}
}
