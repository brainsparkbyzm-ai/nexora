import { describe, expect, it } from "vitest"
import { createArticleApiSchema } from "./articleValidation"

const validPayload = {
  title: "A practical guide",
  slug: "a-practical-guide",
  excerpt: "A short summary.",
  content: "<p>Article body</p>",
  authorId: "author_123",
  categoryId: "category_123",
  status: "DRAFT" as const,
  scheduledAt: null,
}

describe("createArticleApiSchema", () => {
  it("accepts the admin editor's allowlisted create payload", () => {
    expect(createArticleApiSchema.safeParse(validPayload).success).toBe(true)
  })

  it("rejects unexpected properties rather than passing them to the service", () => {
    const result = createArticleApiSchema.safeParse({
      ...validPayload,
      isAdmin: true,
    })

    expect(result.success).toBe(false)
  })

  it("rejects missing required relations and empty article content", () => {
    expect(
      createArticleApiSchema.safeParse({
        ...validPayload,
        authorId: "",
        content: "",
      }).success,
    ).toBe(false)
  })

  it("rejects invalid canonical URLs", () => {
    expect(
      createArticleApiSchema.safeParse({
        ...validPayload,
        canonicalUrl: "javascript:alert(1)",
      }).success,
    ).toBe(false)
  })
})
