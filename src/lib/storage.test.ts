import { describe, expect, it } from "vitest"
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
