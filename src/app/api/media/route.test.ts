import { beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

const mocks = vi.hoisted(() => ({
  requireRole: vi.fn(),
  normalizeImageBuffer: vi.fn(),
  uploadMedia: vi.fn(),
  isAllowedMediaFile: vi.fn(),
  createMedia: vi.fn(),
  buildRateLimitKey: vi.fn(),
  consumePersistentRateLimit: vi.fn(),
}))

vi.mock("@/lib/auth", () => ({
  requireRole: mocks.requireRole,
}))
vi.mock("@/lib/mediaValidation", () => ({
  normalizeImageBuffer: mocks.normalizeImageBuffer,
}))
vi.mock("@/lib/storage", () => ({
  uploadMedia: mocks.uploadMedia,
  isAllowedMediaFile: mocks.isAllowedMediaFile,
  MAX_UPLOAD_BYTES: 4 * 1024 * 1024,
}))
vi.mock("@/lib/prisma", () => ({
  prisma: { media: { create: mocks.createMedia } },
}))
vi.mock("@/lib/persistentRateLimit", () => ({
  buildRateLimitKey: mocks.buildRateLimitKey,
  consumePersistentRateLimit: mocks.consumePersistentRateLimit,
}))

import { POST } from "./route"

const ORIGIN = "https://www.nexorahub.space"

function uploadRequest(form: FormData, requestOrigin = ORIGIN) {
  return new NextRequest(`${ORIGIN}/api/media`, {
    method: "POST",
    headers: {
      origin: requestOrigin,
      "x-real-ip": "203.0.113.20",
    },
    body: form,
  })
}

describe("media upload authorization boundary", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.requireRole.mockResolvedValue(null)
    mocks.buildRateLimitKey.mockReturnValue("test-media-rate-limit")
    mocks.consumePersistentRateLimit.mockResolvedValue({
      allowed: true,
      remaining: 19,
      resetAt: new Date(Date.now() + 60_000),
    })
    mocks.isAllowedMediaFile.mockReturnValue(true)
    mocks.uploadMedia.mockResolvedValue({ url: "https://cdn.example/image.webp" })
    mocks.createMedia.mockResolvedValue({ id: "media_123" })
  })

  it("rejects cross-origin uploads before checking a session", async () => {
    const response = await POST(
      uploadRequest(new FormData(), "https://attacker.example"),
    )

    expect(response.status).toBe(403)
    expect(mocks.requireRole).not.toHaveBeenCalled()
    expect(mocks.uploadMedia).not.toHaveBeenCalled()
  })

  it("does not accept uploads from a visitor without an admin session", async () => {
    const response = await POST(uploadRequest(new FormData()))

    expect(response.status).toBe(401)
    expect(mocks.consumePersistentRateLimit).not.toHaveBeenCalled()
    expect(mocks.normalizeImageBuffer).not.toHaveBeenCalled()
    expect(mocks.uploadMedia).not.toHaveBeenCalled()
  })

  it("rejects image data that cannot be safely decoded before storage", async () => {
    mocks.requireRole.mockResolvedValue({ sub: "admin_123" })
    mocks.normalizeImageBuffer.mockRejectedValue(new Error("invalid image bytes"))
    const form = new FormData()
    form.set("file", new File(["not an image"], "fake.png", { type: "image/png" }))
    form.set("altText", "Test image")

    const response = await POST(uploadRequest(form))

    expect(response.status).toBe(415)
    expect(mocks.normalizeImageBuffer).toHaveBeenCalledOnce()
    expect(mocks.uploadMedia).not.toHaveBeenCalled()
    expect(mocks.createMedia).not.toHaveBeenCalled()
  })
})
