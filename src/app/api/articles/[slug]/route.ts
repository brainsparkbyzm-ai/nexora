import type { NextRequest } from "next/server"
import { apiError, apiSuccess } from "@/lib/apiResponse"
import { enforceRequestRateLimit } from "@/lib/requestRateLimit"
import { requireRole } from "@/lib/auth"
import {
	findArticleByIdOrSlug,
	deleteArticle as deleteArticleRow,
} from "@/repositories/articleRepository"
import {
	getArticleForReading,
	updateArticle,
	type UpdateArticleInput,
} from "@/services/articleService"

type RouteContext = { params: Promise<{ slug: string }> }

export async function GET(request: NextRequest, { params }: RouteContext) {
	const { slug } = await params
	const limited = enforceRequestRateLimit(request, `api-article-detail:${slug.slice(0, 120)}`, { windowMs: 60_000, limit: 30 })
	if (limited) return limited

	const article = await getArticleForReading(slug)
	if (!article) return apiError("Article not found.", 404)
	return apiSuccess(article)
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
	const { slug } = await params
	const session = await requireRole("ADMIN")
	if (!session) return apiError("Unauthorized. Admin role is required.", 401)

	const existing = await findArticleByIdOrSlug(slug)
	if (!existing) return apiError("Article not found.", 404)

	let body: unknown
	try {
		body = await request.json()
	} catch {
		return apiError("Invalid JSON body.")
	}

	try {
		if (!body || typeof body !== "object" || Array.isArray(body)) return apiError("Invalid article payload.", 400)
		const article = await updateArticle(existing.id, body as UpdateArticleInput)
		return apiSuccess(article)
	} catch (error) {
		return apiError(error instanceof Error ? error.message : "Failed to update article.", 422)
	}
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
	const { slug } = await params
	const session = await requireRole("ADMIN")
	if (!session) return apiError("Unauthorized. Admin role is required.", 401)

	const existing = await findArticleByIdOrSlug(slug)
	if (!existing) return apiError("Article not found.", 404)
	await deleteArticleRow(existing.id)
	return apiSuccess({ status: "deleted" })
}
