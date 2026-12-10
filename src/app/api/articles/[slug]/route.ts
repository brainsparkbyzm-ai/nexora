import type { NextRequest } from "next/server"
import { enforceSameOriginMutation } from "@/lib/requestSecurity"
import { apiError, apiSuccess, apiRateLimited } from "@/lib/apiResponse"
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
import { updateArticleApiSchema } from "@/lib/articleValidation"
import {
  buildRateLimitKey,
  consumePersistentRateLimit,
} from "@/lib/persistentRateLimit"

type RouteContext = { params: Promise<{ slug: string }> }

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { slug } = await params
  const limited = enforceRequestRateLimit(request, "api-article-detail", {
    windowMs: 60_000,
    limit: 30,
  })
  if (limited) return limited

  const article = await getArticleForReading(slug)
  if (!article) return apiError("Article not found.", 404)
  return apiSuccess(article)
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const originFailure = enforceSameOriginMutation(request)
  if (originFailure) return originFailure
  const session = await requireRole("ADMIN")
  if (!session) return apiError("Unauthorized. Admin role is required.", 401)

  const limited = await consumePersistentRateLimit(
    buildRateLimitKey("article-update", session.sub),
    { windowMs: 60_000, limit: 20 },
  ).catch((error) => {
    console.error("[articles] Update rate-limit check failed", error)
    return null
  })
  if (!limited) return apiError("Article update is temporarily unavailable.", 503)
  if (!limited.allowed) {
    return apiRateLimited(
      Math.max(1, Math.ceil((limited.resetAt.getTime() - Date.now()) / 1000)),
    )
  }

  const { slug } = await params
  const existing = await findArticleByIdOrSlug(slug)
  if (!existing) return apiError("Article not found.", 404)

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return apiError("Invalid JSON body.")
  }

  const parsed = updateArticleApiSchema.safeParse(body)
  if (!parsed.success) {
    return apiError(
      "Invalid article update payload.",
      400,
      parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    )
  }

  const updateInput: UpdateArticleInput = {
    ...parsed.data,
    editedBy: session.sub,
  }

  try {
    const article = await updateArticle(existing.id, updateInput)
    return apiSuccess(article)
  } catch (error) {
    console.error("[articles] Article update failed", error)
    return apiError("Unable to update the article. Please review the submitted fields.", 422)
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const originFailure = enforceSameOriginMutation(request)
  if (originFailure) return originFailure
  const session = await requireRole("ADMIN")
  if (!session) return apiError("Unauthorized. Admin role is required.", 401)

  try {
    const limited = await consumePersistentRateLimit(
      buildRateLimitKey("article-delete", session.sub),
      { windowMs: 60_000, limit: 10 },
    )
    if (!limited.allowed) {
      return apiRateLimited(
        Math.max(1, Math.ceil((limited.resetAt.getTime() - Date.now()) / 1000)),
      )
    }
  } catch (error) {
    console.error("[articles] Delete rate-limit check failed", error)
    return apiError("Article deletion is temporarily unavailable.", 503)
  }

  const { slug } = await params
  const existing = await findArticleByIdOrSlug(slug)
  if (!existing) return apiError("Article not found.", 404)

  try {
    await deleteArticleRow(existing.id)
    return apiSuccess({ status: "deleted" })
  } catch (error) {
    console.error("[articles] Article deletion failed", error)
    return apiError("Unable to delete the article.", 500)
  }
}
