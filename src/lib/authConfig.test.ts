import { afterEach, describe, expect, it, vi } from "vitest"
import { getAuthSecretKey, getSessionCookieOptions } from "./authConfig"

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

describe("getSessionCookieOptions", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it("sets secure, HTTP-only, same-site session cookie flags in production", () => {
    vi.stubEnv("NODE_ENV", "production")
    expect(getSessionCookieOptions()).toEqual({
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    })
  })
})
