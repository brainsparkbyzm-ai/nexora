import { afterEach, describe, expect, it, vi } from "vitest"
import { prisma } from "@/lib/prisma"
import { buildRateLimitKey, consumePersistentRateLimit } from "./persistentRateLimit"

describe("buildRateLimitKey", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it("is deterministic and scopes identities independently", () => {
    vi.stubEnv("AUTH_SECRET", "test-only-secret-with-more-than-32-bytes")

    expect(buildRateLimitKey("auth-account", "USER@example.com")).toBe(
      buildRateLimitKey("auth-account", "user@example.com"),
    )
    expect(buildRateLimitKey("auth-account", "user@example.com")).not.toBe(
      buildRateLimitKey("auth-ip", "user@example.com"),
    )
  })

  it("does not store the original identifier in the key", () => {
    vi.stubEnv("AUTH_SECRET", "test-only-secret-with-more-than-32-bytes")
    const key = buildRateLimitKey("auth-account", "private@example.com")

    expect(key).not.toContain("private@example.com")
    expect(key).toMatch(/^auth-account:[a-f0-9]{64}$/)
  })

  it("requires a strong authentication secret", () => {
    vi.stubEnv("AUTH_SECRET", "short-secret")
    expect(() => buildRateLimitKey("auth-account", "user@example.com")).toThrow(
      /at least 32 random bytes/i,
    )
  })
})

describe("consumePersistentRateLimit", () => {
  it("enforces a shared fixed-window count in PostgreSQL", async () => {
    vi.stubEnv("AUTH_SECRET", "test-only-secret-with-more-than-32-bytes")
    const identity = "integration-" + Date.now() + "-" + Math.random().toString(36)
    const key = buildRateLimitKey("integration-test", identity)

    try {
      const first = await consumePersistentRateLimit(key, { limit: 2, windowMs: 30_000 })
      const second = await consumePersistentRateLimit(key, { limit: 2, windowMs: 30_000 })
      const third = await consumePersistentRateLimit(key, { limit: 2, windowMs: 30_000 })

      expect(first.allowed).toBe(true)
      expect(second.allowed).toBe(true)
      expect(third.allowed).toBe(false)
      expect(third.remaining).toBe(0)
    } finally {
      await prisma.rateLimitBucket.deleteMany({ where: { key } })
    }
  })
})
