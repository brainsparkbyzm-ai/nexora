import { beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

const mocks = vi.hoisted(() => ({
  requireRole: vi.fn(),
  listArticles: vi.fn(),
  createArticle: vi.fn(),
  enforceRequestRateLimit: vi.fn(),
  buildRateLimitKey: vi.fn(),
  consumePersistentRateLimit: vi.fn(),
}))

vi.mock("@/lib/auth", () => ({
  requireRole: mocks.requireRole,
}))
vi.mock("@/repositories/articleRepository", () => ({
  listArticles: mocks.listArticles,
}))
vi.mock("@/services/articleService", () => ({
  createArticle: mocks.createArticle,
}))
vi.mock("@/lib/requestRateLimit", () => ({
  enforceRequestRateLimit: mocks.enforceRequestRateLimit,
}))
vi.mock("@/lib/persistentRateLimit", () => ({
  buildRateLimitKey: mocks.buildRateLimitKey,
  consumePersistentRateLimit: mocks.consumePersistentRateLimit,
}))

import { GET, POST } from "./route"

const ORIGIN = "https://www.nexorahub.space"
const validArticle = {
  title: "A practical guide",
  slug: "a-practical-guide",
  excerpt: "A short summary.",
  content: "<p>Article body</p>",
  authorId: "author_123",
  categoryId: "category_123",
  status: "DRAFT",
  scheduledAt: null,
}

function postRequest(body: unknown, requestOrigin = ORIGIN) {
  return new NextRequest(`${ORIGIN}/api/articles`, {
    method: "POST",
    headers: {
      origin: requestOrigin,
      "content-type": "application/json",
      "sec-fetch-site": requestOrigin === ORIGIN ? "same-origin" : "cross-site",
    },
    body: JSON.stringify(body),
  })
}

describe("article API authorization boundary", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.enforceRequestRateLimit.mockReturnValue(null)
    mocks.listArticles.mockResolvedValue({
      items: [],
      total: 0,
      page: 1,
      pageSize: 20,
    })
    mocks.createArticle.mockResolvedValue({ id: "article_123", ...validArticle })
    mocks.buildRateLimitKey.mockReturnValue("test-article-rate-limit")
    mocks.consumePersistentRateLimit.mockResolvedValue({
      allowed: true,
      remaining: 9,
      resetAt: new Date(Date.now() + 60_000),
    })
  })

  it("never returns drafts to a request without an admin session", async () => {
    mocks.requireRole.mockResolvedValue(null)

    const response = await GET(
      new NextRequest(`${ORIGIN}/api/articles?status=DRAFT`),
    )

    expect(response.status).toBe(401)
    expect(mocks.listArticles).not.toHaveBeenCalled()
  })

  it("allows the public list to default to published articles only", async () => {
    const response = await GET(new NextRequest(`${ORIGIN}/api/articles`))

    expect(response.status).toBe(200)
    expect(mocks.listArticles).toHaveBeenCalledWith(
      expect.objectContaining({ status: "PUBLISHED" }),
    )
  })

  it("rejects cross-origin writes before checking the admin session", async () => {
    const response = await POST(postRequest(validArticle, "https://attacker.example"))

    expect(response.status).toBe(403)
    expect(mocks.requireRole).not.toHaveBeenCalled()
    expect(mocks.createArticle).not.toHaveBeenCalled()
  })

  it("does not call the article service when the session is not an admin", async () => {
    mocks.requireRole.mockResolvedValue(null)

    const response = await POST(postRequest(validArticle))

    expect(response.status).toBe(401)
    expect(mocks.createArticle).not.toHaveBeenCalled()
    expect(mocks.consumePersistentRateLimit).not.toHaveBeenCalled()
  })

  it("rejects unallowlisted client fields even for an authenticated admin", async () => {
    mocks.requireRole.mockResolvedValue({ sub: "admin_123" })

    const response = await POST(postRequest({ ...validArticle, isAdmin: true }))

    expect(response.status).toBe(400)
    expect(mocks.createArticle).not.toHaveBeenCalled()
  })

  it("creates only schema-approved article fields for an authenticated admin", async () => {
    mocks.requireRole.mockResolvedValue({ sub: "admin_123" })

    const response = await POST(postRequest(validArticle))

    expect(response.status).toBe(201)
    expect(mocks.createArticle).toHaveBeenCalledWith(
      expect.objectContaining({
        title: validArticle.title,
        slug: validArticle.slug,
        authorId: validArticle.authorId,
        categoryId: validArticle.categoryId,
        status: validArticle.status,
      }),
    )
  })
})
