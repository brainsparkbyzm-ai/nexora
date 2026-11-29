import type { NextRequest } from "next/server"
import { apiError, apiSuccess } from "@/lib/apiResponse"
import { requireRole } from "@/lib/auth"
import { listArticles } from "@/repositories/articleRepository"
import {
	createArticle,
	type CreateArticleInput,
} from "@/services/articleService"

export async function GET(request: NextRequest) {
	const params = request.nextUrl.searchParams
	const requestedStatus = params.get("status")
	let status: "PUBLISHED" | "DRAFT" | "ARCHIVED" = "PUBLISHED"

	if (requestedStatus && requestedStatus !== "PUBLISHED") {
		const session = await requireRole("ADMIN")
		if (!session) return apiError("Unauthorized. Admin role is required.", 401)
		if (requestedStatus !== "DRAFT" && requestedStatus !== "ARCHIVED") {
			return apiError("Invalid article status.", 400)
		}
		status = requestedStatus
	}

	const result = await listArticles({
		status,
		categorySlug: params.get("category")?.slice(0, 100) ?? undefined,
		page: Math.min(1000, Math.max(1, Number(params.get("page") ?? "1") || 1)),
		pageSize: Math.min(50, Math.max(1, Number(params.get("pageSize") ?? "20") || 20)),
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
		if (!body || typeof body !== "object") {
			return apiError("Invalid article payload.")
		}

		const article = await createArticle(body as CreateArticleInput)

		return apiSuccess(article, 201)
	} catch (error) {
		return apiError(
			error instanceof Error
				? error.message
				: "Failed to create article.",
			422,
		)
	}
}