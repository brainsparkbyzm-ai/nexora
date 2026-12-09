import { z } from "zod"

const optionalText = (max: number) =>
  z.string().max(max).nullable().optional()

/**
 * Explicit allowlist for the admin editor's create payload.
 * Editor-only fields such as scheduledAt are accepted for compatibility but
 * are not passed into the createArticle service.
 */
export const createArticleApiSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    slug: z.string().max(180).optional(),
    excerpt: z.string().max(1_000),
    content: z.string().min(1).max(1_000_000),
    authorId: z.string().min(1).max(128),
    categoryId: z.string().min(1).max(128),
    heroImage: optionalText(2_048),
    tagIds: z
      .array(z.string().min(1).max(128))
      .max(100)
      .refine((ids) => new Set(ids).size === ids.length, "Tag IDs must be unique.")
      .optional(),
    status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
    featured: z.boolean().optional(),
    trending: z.boolean().optional(),
    seoTitle: optionalText(200),
    seoDescription: optionalText(500),
    canonicalUrl: z
      .union([z.string().url().max(2_048), z.literal("")])
      .refine((value) => {
        if (!value) return true
        const protocol = new URL(value).protocol
        return protocol === "http:" || protocol === "https:"
      }, "Canonical URL must use HTTP or HTTPS.")
      .nullable()
      .optional(),
    scheduledAt: z.string().max(40).nullable().optional(),
    publishedAt: z.string().max(40).nullable().optional(),
    schemaType: z.string().max(64).nullable().optional(),
  })
  .strict()

/**
 * Update payloads are allowlisted and unknown editor-only fields are stripped.
 * The route assigns editedBy from the authenticated session, never the client.
 */
export const updateArticleApiSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    slug: z.string().max(180).optional(),
    excerpt: z.string().max(1_000).optional(),
    content: z.string().min(1).max(1_000_000).optional(),
    authorId: z.string().min(1).max(128).optional(),
    categoryId: z.string().min(1).max(128).optional(),
    heroImage: optionalText(2_048),
    status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
    featured: z.boolean().optional(),
    trending: z.boolean().optional(),
    seoTitle: optionalText(200),
    seoDescription: optionalText(500),
    canonicalUrl: z
      .union([z.string().url().max(2_048), z.literal("")])
      .refine((value) => {
        if (!value) return true
        const protocol = new URL(value).protocol
        return protocol === "http:" || protocol === "https:"
      }, "Canonical URL must use HTTP or HTTPS.")
      .nullable()
      .optional(),
  })
  .refine(
    (input) => Object.values(input).some((value) => value !== undefined),
    "At least one editable article field is required.",
  )
