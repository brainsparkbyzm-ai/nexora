import { describe, expect, it } from "vitest"
import { deleteMedia, getSignedUploadUrl } from "./storage"
import { isAllowedMediaFile, MAX_UPLOAD_BYTES } from "./mediaUploadRules"

describe("isAllowedMediaFile", () => {
  it("accepts supported images within the Vercel-safe upload limit", () => {
    expect(isAllowedMediaFile("image/jpeg", MAX_UPLOAD_BYTES)).toBe(true)
    expect(isAllowedMediaFile("image/png", 1024)).toBe(true)
    expect(isAllowedMediaFile("image/webp", 1024)).toBe(true)
    expect(isAllowedMediaFile("image/avif", 1024)).toBe(true)
  })

  it("rejects unsupported types, empty files, and files above the upload limit", () => {
    expect(isAllowedMediaFile("image/svg+xml", 1024)).toBe(false)
    expect(isAllowedMediaFile("application/octet-stream", 1024)).toBe(false)
    expect(isAllowedMediaFile("image/jpeg", 0)).toBe(false)
    expect(isAllowedMediaFile("image/jpeg", MAX_UPLOAD_BYTES + 1)).toBe(false)
  })
})

describe("managed storage keys", () => {
  it("rejects path traversal and arbitrary object keys before storage access", async () => {
    await expect(deleteMedia("../../private.txt")).rejects.toThrow(/invalid managed media object key/i)
    await expect(getSignedUploadUrl("uploads/2026/../secret.webp", "image/webp")).rejects.toThrow(/invalid managed media object key/i)
  })

  it("rejects unsupported signed upload content types", async () => {
    await expect(getSignedUploadUrl("uploads/2026/abcdefgh1234.webp", "image/svg+xml")).rejects.toThrow(/unsupported media content type/i)
  })
})
