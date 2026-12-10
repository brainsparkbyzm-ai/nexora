import type { NextRequest } from "next/server"
import { enforceSameOriginMutation } from "@/lib/requestSecurity"
import type { CreateArticleInput } from "@/services/articleService"
import { apiError, apiSuccess, apiRateLimited } from "@/lib/apiResponse"
import { enforceRequestRateLimit } from "@/lib/requestRateLimit"
import { requireRole } from "@/lib/auth"
import { listArticles } from "@/repositories/articleRepository"
import { createArticle } from "@/services/articleService"
import { createArticleApiSchema } from "@/lib/articleValidation"
import {
  buildRateLimitKey,
  consumePersistentRateLimit,
} from "@/lib/persistentRateLimit"

const allowedStatuses = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const

export async function GET(request: NextRequest) {
  const limited = enforceRequestRateLimit(request, "api-articles", {
    windowMs: 60_000,
    limit: 30,
  })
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
        return apiError(
          "Unauthorized. Admin role is required to view non-public articles.",
          401,
        )
      }
    }

    status = requestedStatus as (typeof allowedStatuses)[number]
  }

  const requestedPage = Number(params.get("page") ?? "1")
  const requestedPageSize = Number(params.get("pageSize") ?? "20")
  const page = Number.isFinite(requestedPage)
    ? Math.min(1000, Math.max(1, Math.floor(requestedPage)))
    : 1
  const pageSize = Number.isFinite(requestedPageSize)
    ? Math.min(50, Math.max(1, Math.floor(requestedPageSize)))
    : 20

  const result = await listArticles({
    status,
    categorySlug: params.get("category")?.slice(0, 100) ?? undefined,
    page,
    pageSize,
  })

  return apiSuccess(result)
}

export async function POST(request: NextRequest) {
  const originFailure = enforceSameOriginMutation(request)
  if (originFailure) return originFailure
  const session = await requireRole("ADMIN")
  if (!session) {
    return apiError("Unauthorized. Admin role is required.", 401)
  }

  try {
    const rateLimit = await consumePersistentRateLimit(
      buildRateLimitKey("article-create", session.sub),
      { windowMs: 60_000, limit: 10 },
    )

    if (!rateLimit.allowed) {
      return apiRateLimited(
        Math.max(1, Math.ceil((rateLimit.resetAt.getTime() - Date.now()) / 1000)),
      )
    }
  } catch (error) {
    console.error("[articles] Persistent rate-limit check failed", error)
    return apiError("Article creation is temporarily unavailable.", 503)
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return apiError("Invalid JSON body.")
  }

  const parsed = createArticleApiSchema.safeParse(body)
  if (!parsed.success) {
    return apiError(
      "Invalid article payload.",
      400,
      parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    )
  }

  const input = parsed.data
  const articleInput: CreateArticleInput = {
    title: input.title,
    slug: input.slug,
    excerpt: input.excerpt,
    content: input.content,
    authorId: input.authorId,
    categoryId: input.categoryId,
    heroImage: input.heroImage,
    tagIds: input.tagIds,
    status: input.status,
    featured: input.featured,
    trending: input.trending,
    seoTitle: input.seoTitle,
    seoDescription: input.seoDescription,
    canonicalUrl: input.canonicalUrl,
  }

  try {
    const article = await createArticle(articleInput)
    return apiSuccess(article, 201)
  } catch (error) {
    console.error("[articles] Article creation failed", error)
    return apiError(
      "Unable to create the article. Check the selected author, category and tags.",
      422,
    )
  }
}
