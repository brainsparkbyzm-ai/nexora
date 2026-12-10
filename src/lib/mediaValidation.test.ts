import { describe, expect, it } from "vitest"
import { matchesImageSignature, normalizeImageBuffer } from "./mediaValidation"

const validPng = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGBgAAAABQABpfZFQAAAAABJRU5ErkJggg==",
  "base64",
)

describe("matchesImageSignature", () => {
  it("accepts matching JPEG, PNG, WebP, and AVIF signatures", () => {
    expect(matchesImageSignature("image/jpeg", Buffer.from([0xff, 0xd8, 0xff, 0x00]))).toBe(true)
    expect(matchesImageSignature("image/png", Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(true)
    expect(matchesImageSignature("image/webp", Buffer.from("RIFF0000WEBP", "ascii"))).toBe(true)
    expect(matchesImageSignature("image/avif", Buffer.from("0000ftypavif", "ascii"))).toBe(true)
    expect(matchesImageSignature("image/avif", Buffer.from("0000ftypavis", "ascii"))).toBe(true)
  })

  it("rejects MIME and content mismatches", () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    expect(matchesImageSignature("image/jpeg", png)).toBe(false)
    expect(matchesImageSignature("image/png", Buffer.from("not an image"))).toBe(false)
  })

  it("rejects unsupported SVG and truncated image data", () => {
    expect(matchesImageSignature("image/svg+xml", Buffer.from("<svg/>"))).toBe(false)
    expect(matchesImageSignature("image/jpeg", Buffer.from([0xff, 0xd8]))).toBe(false)
    expect(matchesImageSignature("image/webp", Buffer.from("RIFFWEBP"))).toBe(false)
  })
})

describe("normalizeImageBuffer", () => {
  it("fully decodes and normalizes a valid PNG to WebP", async () => {
    const output = await normalizeImageBuffer("image/png", validPng)
    expect(output.toString("ascii", 0, 4)).toBe("RIFF")
    expect(output.toString("ascii", 8, 12)).toBe("WEBP")
  })

  it("rejects signature-only files that are not decodable images", async () => {
    const fakePng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    await expect(normalizeImageBuffer("image/png", fakePng)).rejects.toThrow()
  })

  it("rejects unsupported MIME types", async () => {
    await expect(normalizeImageBuffer("image/svg+xml", Buffer.from("<svg/>"))).rejects.toThrow()
  })
})
