import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  getCookie: vi.fn(),
  userFindUnique: vi.fn(),
}))

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: mocks.getCookie }),
}))
vi.mock("@/lib/prisma", () => ({
  prisma: { user: { findUnique: mocks.userFindUnique } },
}))

import { createSessionCookie, getSession } from "./auth"

const changedAt = new Date("2026-12-01T10:00:00.000Z")
const activeAccount = {
  id: "test-user-123",
  email: "session-test-user",
  role: "ADMIN",
  isActive: true,
  updatedAt: changedAt,
  author: { id: "test-author-123" },
}

async function issueTestCookie() {
  const token = await createSessionCookie({
    sub: activeAccount.id,
    email: activeAccount.email,
    role: "ADMIN",
    userUpdatedAt: changedAt.toISOString(),
  })
  mocks.getCookie.mockReturnValue({ value: token })
}

describe("database-backed admin session verification", () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    vi.stubEnv("AUTH_SECRET", "test-only-session-secret-value-long-enough")
    mocks.userFindUnique.mockResolvedValue(activeAccount)
    await issueTestCookie()
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it("accepts a valid active admin with a matching database session version", async () => {
    await expect(getSession()).resolves.toMatchObject({
      sub: activeAccount.id,
      email: activeAccount.email,
      role: "ADMIN",
      userUpdatedAt: changedAt.toISOString(),
    })
  })

  it("rejects a session after the account is deactivated", async () => {
    mocks.userFindUnique.mockResolvedValue({ ...activeAccount, isActive: false })
    await expect(getSession()).resolves.toBeNull()
  })

  it("rejects tokens after the role or account update version changes", async () => {
    mocks.userFindUnique.mockResolvedValue({ ...activeAccount, role: "USER" })
    await expect(getSession()).resolves.toBeNull()

    mocks.userFindUnique.mockResolvedValue({
      ...activeAccount,
      updatedAt: new Date("2026-12-02T10:00:00.000Z"),
    })
    await expect(getSession()).resolves.toBeNull()
  })

  it("rejects an admin account without its author profile", async () => {
    mocks.userFindUnique.mockResolvedValue({ ...activeAccount, author: null })
    await expect(getSession()).resolves.toBeNull()
  })

  it("fails closed if the database cannot verify the session", async () => {
    mocks.userFindUnique.mockRejectedValue(new Error("database unavailable"))
    await expect(getSession()).resolves.toBeNull()
  })

  it("does not query the database when no session cookie exists", async () => {
    mocks.getCookie.mockReturnValue(undefined)
    await expect(getSession()).resolves.toBeNull()
    expect(mocks.userFindUnique).not.toHaveBeenCalled()
  })
})
