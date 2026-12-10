import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { SignJWT, jwtVerify } from "jose"
import bcrypt from "bcryptjs"
import { createHash } from "node:crypto"
import { prisma } from "@/lib/prisma"
import type { UserRole } from "@prisma/client"
import {
  getAuthSecretKey,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
} from "@/lib/authConfig"

export type SessionPayload = {
  sub: string
  email: string
  role: UserRole
  /**
   * A snapshot of User.updatedAt. Updating a user's password, email or role
   * invalidates every token issued before that change without storing tokens.
   */
  userUpdatedAt: string
}

const PASSWORD_HASH_PREFIX = "s256:"

function prehashPassword(password: string): string {
  if (Buffer.byteLength(password, "utf8") > 128) {
    throw new Error("Passwords must not exceed 128 UTF-8 bytes.")
  }

  return createHash("sha256").update(password, "utf8").digest("base64url")
}

export async function hashPassword(password: string): Promise<string> {
  const digest = prehashPassword(password)
  return PASSWORD_HASH_PREFIX + await bcrypt.hash(digest, 12)
}

export async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  if (hash.startsWith(PASSWORD_HASH_PREFIX)) {
    const digest = prehashPassword(password)
    return bcrypt.compare(digest, hash.slice(PASSWORD_HASH_PREFIX.length))
  }

  // Older stored hashes used raw bcrypt inputs. Reject longer candidates
  // rather than silently treating different passwords as the same 72 bytes.
  if (Buffer.byteLength(password, "utf8") > 72) return false
  return bcrypt.compare(password, hash)
}

export async function createSessionCookie(
  payload: SessionPayload,
): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(String(SESSION_TTL_SECONDS) + "s")
    .sign(getAuthSecretKey())
}

export async function verifySessionToken(
  token: string,
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecretKey())

    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      (payload.role !== "USER" && payload.role !== "ADMIN") ||
      typeof payload.userUpdatedAt !== "string" ||
      Number.isNaN(new Date(payload.userUpdatedAt).getTime())
    ) {
      return null
    }

    return {
      sub: payload.sub,
      email: payload.email,
      role: payload.role as UserRole,
      userUpdatedAt: new Date(payload.userUpdatedAt).toISOString(),
    }
  } catch {
    return null
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const store = await cookies()
  store.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions())
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies()
  store.delete(SESSION_COOKIE_NAME)
}

/**
 * A valid signature alone is not sufficient: check the live account record
 * on every server-side authorization path. Deactivation, role/password/email
 * changes, lost admin-author access and deleted accounts invalidate stale sessions.
 */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies()
  const token = store.get(SESSION_COOKIE_NAME)?.value

  if (!token) return null

  const session = await verifySessionToken(token)
  if (!session) return null

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.sub },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        updatedAt: true,
        author: { select: { id: true } },
      },
    })

    if (
      !user ||
      !user.isActive ||
      (user.role === "ADMIN" && !user.author) ||
      user.email.toLowerCase() !== session.email.toLowerCase() ||
      user.role !== session.role ||
      user.updatedAt.toISOString() !== session.userUpdatedAt
    ) {
      return null
    }

    return session
  } catch (error) {
    // Fail closed during database outages or before additive security DDL completes.
    console.error("[auth] Database session verification failed", error)
    return null
  }
}

export async function getCurrentUser() {
  const session = await getSession()
  if (!session) return null

  try {
    return await prisma.user.findUnique({
      where: { id: session.sub },
      select: {
        id: true,
        email: true,
        role: true,
        updatedAt: true,
      },
    })
  } catch (error) {
    console.error("[auth] Current-user lookup failed", error)
    return null
  }
}

const ROLE_RANK: Record<UserRole, number> = {
  USER: 1,
  ADMIN: 2,
}

export function roleSatisfies(
  role: UserRole,
  minimumRole: UserRole,
): boolean {
  return ROLE_RANK[role] >= ROLE_RANK[minimumRole]
}

/** Database-verified authorization for API routes and server actions. */
export async function requireRole(minimumRole: UserRole) {
  const session = await getSession()

  if (!session || !roleSatisfies(session.role, minimumRole)) {
    return null
  }

  return session
}

/** Database-verified authorization for protected admin pages. */
export async function requireRoleOrRedirect(minimumRole: UserRole) {
  const session = await getSession()

  if (!session || !roleSatisfies(session.role, minimumRole)) {
    redirect("/admin/login")
  }

  let user: { role: UserRole; isActive: boolean; author: { id: string } | null } | null
  try {
    user = await prisma.user.findUnique({
      where: { id: session.sub },
      select: {
        role: true,
        isActive: true,
        author: { select: { id: true } },
      },
    })
  } catch (error) {
    console.error("[auth] Admin account lookup failed", error)
    redirect("/admin/login")
  }

  if (
    !user ||
    !user.isActive ||
    user.role !== session.role ||
    !roleSatisfies(user.role, minimumRole) ||
    !user.author
  ) {
    redirect("/admin/login")
  }

  return {
    ...session,
    authorId: user.author.id,
  }
}

export async function authenticate(
  email: string,
  password: string,
) {
  const normalizedEmail = email.trim().toLowerCase()
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  })

  if (!user || !user.isActive) return null

  const valid = await verifyPassword(password, user.passwordHash)
  if (!valid) return null

  return user
}
