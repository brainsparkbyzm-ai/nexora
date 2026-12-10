import { describe, expect, it } from "vitest"
import bcrypt from "bcryptjs"
import { hashPassword, verifyPassword } from "./auth"

describe("password hashing", () => {
  it("keeps the full password significant beyond bcrypt's 72-byte input limit", async () => {
    const firstPassword = "a".repeat(80) + "-first"
    const secondPassword = "a".repeat(80) + "-second"
    const hash = await hashPassword(firstPassword)

    expect(hash.startsWith("s256:")).toBe(true)
    await expect(verifyPassword(firstPassword, hash)).resolves.toBe(true)
    await expect(verifyPassword(secondPassword, hash)).resolves.toBe(false)
  })

  it("continues to verify legacy bcrypt hashes", async () => {
    const legacyHash = await bcrypt.hash("existing-password", 12)
    await expect(verifyPassword("existing-password", legacyHash)).resolves.toBe(true)
    await expect(verifyPassword("wrong-password", legacyHash)).resolves.toBe(false)
  })

  it("rejects overlong candidates for legacy hashes instead of allowing bcrypt truncation", async () => {
    const legacyHash = await bcrypt.hash("a".repeat(72), 12)
    await expect(verifyPassword("a".repeat(72) + "extra", legacyHash)).resolves.toBe(false)
  })

  it("rejects passwords above the documented UTF-8 byte limit", async () => {
    await expect(hashPassword("é".repeat(65))).rejects.toThrow(/128 UTF-8 bytes/i)
  })
})
