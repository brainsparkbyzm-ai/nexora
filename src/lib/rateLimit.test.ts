import { afterEach, describe, expect, it, vi } from "vitest"
import { checkRateLimit, getClientIp } from "./rateLimit"

describe("checkRateLimit", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("allows requests up to the configured limit and blocks the next one", () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-11-29T12:00:00.000Z"))
    expect(checkRateLimit("test-limit-a", { limit: 2, windowMs: 60_000 })).toMatchObject({ allowed: true, remaining: 1 })
    expect(checkRateLimit("test-limit-a", { limit: 2, windowMs: 60_000 })).toMatchObject({ allowed: true, remaining: 0 })
    expect(checkRateLimit("test-limit-a", { limit: 2, windowMs: 60_000 })).toMatchObject({ allowed: false, remaining: 0 })
  })

  it("resets an expired window", () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-11-29T12:00:00.000Z"))
    checkRateLimit("test-limit-b", { limit: 1, windowMs: 1_000 })
    vi.advanceTimersByTime(1_001)
    expect(checkRateLimit("test-limit-b", { limit: 1, windowMs: 1_000 })).toMatchObject({ allowed: true, remaining: 0 })
  })

  it("isolates limits by key", () => {
    expect(checkRateLimit("test-limit-c1", { limit: 1, windowMs: 60_000 }).allowed).toBe(true)
    expect(checkRateLimit("test-limit-c2", { limit: 1, windowMs: 60_000 }).allowed).toBe(true)
  })
})

describe("getClientIp", () => {
  it("uses the Vercel-provided real IP header", () => {
    expect(getClientIp(new Headers({ "x-real-ip": "203.0.113.20" }))).toBe("203.0.113.20")
  })

  it("does not trust caller-supplied Cloudflare or forwarded-for headers", () => {
    expect(
      getClientIp(
        new Headers({
          "cf-connecting-ip": "203.0.113.10",
          "x-forwarded-for": "198.51.100.5, 203.0.113.20",
        }),
      ),
    ).toBe("unknown")
  })

  it("prefers the Vercel-provided address over untrusted alternate headers", () => {
    expect(
      getClientIp(
        new Headers({
          "x-real-ip": "203.0.113.20",
          "cf-connecting-ip": "198.51.100.5",
          "x-forwarded-for": "198.51.100.6",
        }),
      ),
    ).toBe("203.0.113.20")
  })

  it("rejects malformed edge IP headers", () => {
    expect(getClientIp(new Headers({ "x-real-ip": "not-an-ip" }))).toBe("unknown")
  })
})
