import { afterEach, describe, expect, it, vi } from "vitest"
import { buildRateLimitKey } from "./persistentRateLimit"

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
