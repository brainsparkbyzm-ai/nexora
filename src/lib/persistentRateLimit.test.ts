import { describe, expect, it } from "vitest"
import { buildRateLimitKey } from "./persistentRateLimit"

describe("buildRateLimitKey", () => {
  it("is deterministic and scopes identities independently", () => {
    expect(buildRateLimitKey("auth-account", "USER@example.com")).toBe(
      buildRateLimitKey("auth-account", "user@example.com"),
    )
    expect(buildRateLimitKey("auth-account", "user@example.com")).not.toBe(
      buildRateLimitKey("auth-ip", "user@example.com"),
    )
  })

  it("does not store the original identifier in the key", () => {
    const key = buildRateLimitKey("auth-account", "private@example.com")

    expect(key).not.toContain("private@example.com")
    expect(key).toMatch(/^auth-account:[a-f0-9]{64}$/)
  })
})
