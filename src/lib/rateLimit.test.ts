import { afterEach, describe, expect, it, vi } from "vitest"
import { checkRateLimit, getClientIp } from "./rateLimit"

describe("checkRateLimit", () => {
  afterEach(() => vi.useRealTimers())

  it("allows requests up to the configured limit", () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-11-29T12:00:00.000Z"))

    expect(checkRateLimit("user-a", { limit: 2, windowMs: 60_000 })).toMatchObject({
      allowed: true,
      remaining: 1,
    })
    expect(checkRateLimit("user-a", { limit: 2, windowMs: 60_000 })).toMatchObject({
      allowed: true,
      remaining: 0,
    })
    expect(checkRateLimit("user-a", { limit: 2, windowMs: 60_000 })).toMatchObject({
      allowed: false,
      remaining: 0,
    })
  })

  it("resets an expired fixed window", () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-11-29T12:00:00.000Z"))
    checkRateLimit("user-b", { limit: 1, windowMs: 1_000 })

    vi.advanceTimersByTime(1_001)
    expect(checkRateLimit("user-b", { limit: 1, windowMs: 1_000 })).toMatchObject({
      allowed: true,
      remaining: 0,
    })
  })

  it("keeps limits isolated by key", () => {
    expect(checkRateLimit("user-c", { limit: 1, windowMs: 60_000 }).allowed).toBe(true)
    expect(checkRateLimit("user-d", { limit: 1, windowMs: 60_000 }).allowed).toBe(true)
  })
})

describe("getClientIp", () => {
  it("prefers the platform-provided real IP header", () => {
    const headers = new Headers({
      "x-real-ip": "203.0.113.10",
      "x-forwarded-for": "198.51.100.5, 203.0.113.20",
    })
    expect(getClientIp(headers)).toBe("203.0.113.10")
  })

  it("uses the right-most forwarded address as fallback", () => {
    const headers = new Headers({
      "x-forwarded-for": "198.51.100.5, 203.0.113.20",
    })
    expect(getClientIp(headers)).toBe("203.0.113.20")
  })

  it("returns unknown when no proxy address is present", () => {
    expect(getClientIp(new Headers())).toBe("unknown")
  })
})
