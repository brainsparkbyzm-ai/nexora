import { afterEach, describe, expect, it, vi } from "vitest"
import { enforceRequestRateLimit } from "./requestRateLimit"

describe("enforceRequestRateLimit", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("allows requests under the limit and returns 429 with Retry-After when exceeded", async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-11-29T12:00:00.000Z"))
    const request = () => new Request("https://nexorahub.space/api/test", {
      headers: { "x-real-ip": "203.0.113.25" },
    })

    expect(enforceRequestRateLimit(request(), "test-public-route", { limit: 1, windowMs: 60_000 })).toBeNull()
    const limited = enforceRequestRateLimit(request(), "test-public-route", { limit: 1, windowMs: 60_000 })

    expect(limited?.status).toBe(429)
    expect(limited?.headers.get("Retry-After")).toBe("60")
  })

  it("keeps client IP buckets separate", () => {
    const first = new Request("https://nexorahub.space/api/test", { headers: { "x-real-ip": "203.0.113.26" } })
    const second = new Request("https://nexorahub.space/api/test", { headers: { "x-real-ip": "203.0.113.27" } })

    expect(enforceRequestRateLimit(first, "test-ip-isolation", { limit: 1, windowMs: 60_000 })).toBeNull()
    expect(enforceRequestRateLimit(second, "test-ip-isolation", { limit: 1, windowMs: 60_000 })).toBeNull()
  })
})
