import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  findSubscriberByEmail: vi.fn(),
  createSubscriber: vi.fn(),
  unsubscribeSubscriber: vi.fn(),
  sendEmail: vi.fn(),
  newsletterWelcomeEmail: vi.fn(),
  track: vi.fn(),
}))

vi.mock("@/repositories/newsletterRepository", () => ({
  findSubscriberByEmail: mocks.findSubscriberByEmail,
  createSubscriber: mocks.createSubscriber,
  unsubscribeSubscriber: mocks.unsubscribeSubscriber,
}))
vi.mock("@/lib/email", () => ({
  sendEmail: mocks.sendEmail,
  newsletterWelcomeEmail: mocks.newsletterWelcomeEmail,
}))
vi.mock("@/lib/analytics", () => ({ track: mocks.track }))
vi.mock("@/config/site", () => ({ siteConfig: { url: "https://www.nexorahub.space" } }))

import {
  createUnsubscribeToken,
  isValidUnsubscribeToken,
  unsubscribeFromNewsletterToken,
} from "./newsletterService"

const originalAuthSecret = process.env.AUTH_SECRET

describe("newsletter unsubscribe tokens", () => {
  afterEach(() => {
    if (originalAuthSecret === undefined) delete process.env.AUTH_SECRET
    else process.env.AUTH_SECRET = originalAuthSecret
  })

  beforeEach(() => {
    vi.clearAllMocks()
    process.env.AUTH_SECRET = "test-secret-with-at-least-32-characters"
    mocks.unsubscribeSubscriber.mockResolvedValue({ count: 1 })
  })

  it("creates an authenticated token for a normalized email", () => {
    const token = createUnsubscribeToken("  TEST@Example.com ")
    expect(token.split(".")).toHaveLength(3)
    expect(isValidUnsubscribeToken(token)).toBe(true)
  })

  it("rejects modified tokens and tokens signed with another secret", () => {
    const token = createUnsubscribeToken("test@example.com")
    const parts = token.split(".")
    const iv = parts[0]!
    const ciphertext = parts[1]!
    const tag = parts[2]!
    process.env.AUTH_SECRET = "a-different-secret-with-at-least-32-chars"
    expect(isValidUnsubscribeToken(token)).toBe(false)
    process.env.AUTH_SECRET = "test-secret-with-at-least-32-characters"
    const changedTag = (tag[0] === "A" ? "B" : "A") + tag.slice(1)
    expect(isValidUnsubscribeToken(`${iv}.${ciphertext}.${changedTag}`)).toBe(false)
  })

  it("removes the subscriber only after a valid token is confirmed", async () => {
    const token = createUnsubscribeToken("TEST@example.com")
    await expect(unsubscribeFromNewsletterToken(token)).resolves.toEqual({ success: true })
    expect(mocks.unsubscribeSubscriber).toHaveBeenCalledWith("test@example.com")

    await expect(unsubscribeFromNewsletterToken("invalid.token.value")).resolves.toEqual({ success: false })
    expect(mocks.unsubscribeSubscriber).toHaveBeenCalledTimes(1)
  })

  it("fails closed when AUTH_SECRET is missing or too short", () => {
    process.env.AUTH_SECRET = "short"
    expect(() => createUnsubscribeToken("test@example.com")).toThrow(/AUTH_SECRET/)
  })
})
