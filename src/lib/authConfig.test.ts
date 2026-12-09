import { afterEach, describe, expect, it, vi } from "vitest"
import { getAuthSecretKey } from "./authConfig"

describe("getAuthSecretKey", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it("rejects missing or weak secrets", () => {
    vi.stubEnv("AUTH_SECRET", "too-short")
    expect(() => getAuthSecretKey()).toThrow(/at least 32 random bytes/i)
  })

  it("accepts a secret containing at least 32 bytes", () => {
    vi.stubEnv("AUTH_SECRET", "0123456789abcdef0123456789abcdef")
    expect(getAuthSecretKey()).toHaveLength(32)
  })
})
