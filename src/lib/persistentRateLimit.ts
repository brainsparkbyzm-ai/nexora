import { createHmac } from "node:crypto"
import { getAuthSecretKey } from "@/lib/authConfig"
import { prisma } from "@/lib/prisma"

type RateLimitRow = {
  count: number
  resetAt: Date
}

export type PersistentRateLimitResult = {
  allowed: boolean
  remaining: number
  resetAt: Date
}

let cleanupCounter = 0

/**
 * Store only a one-way hash of the identity, never a raw email or IP address.
 * The scope keeps independent limits separate.
 */
export function buildRateLimitKey(scope: string, identity: string): string {
  const safeScope = scope.trim().toLowerCase()
  if (!safeScope || safeScope.length > 40 || !identity) {
    throw new Error("Invalid rate-limit key.")
  }

  const digest = createHmac("sha256", getAuthSecretKey())
    .update(identity.trim().toLowerCase())
    .digest("hex")

  return safeScope + ":" + digest
}

/**
 * PostgreSQL-backed atomic fixed-window limiter. The UPSERT makes concurrent
 * requests share one counter across serverless instances and cold starts.
 * If the database is unavailable, callers must fail closed.
 */
export async function consumePersistentRateLimit(
  key: string,
  options: { limit: number; windowMs: number },
): Promise<PersistentRateLimitResult> {
  if (
    !key ||
    key.length > 120 ||
    !Number.isInteger(options.limit) ||
    options.limit < 1 ||
    !Number.isInteger(options.windowMs) ||
    options.windowMs < 1
  ) {
    throw new Error("Invalid persistent rate-limit configuration.")
  }

  const sql = [
    'INSERT INTO "RateLimitBucket" ("key", "count", "resetAt", "updatedAt")',
    "VALUES ($1, 1, NOW() + ($2 * INTERVAL '1 millisecond'), NOW())",
    'ON CONFLICT ("key") DO UPDATE SET',
    '"count" = CASE WHEN "RateLimitBucket"."resetAt" <= NOW() THEN 1 ELSE LEAST("RateLimitBucket"."count" + 1, $3) END,',
    "\"resetAt\" = CASE WHEN \"RateLimitBucket\".\"resetAt\" <= NOW() THEN NOW() + ($2 * INTERVAL '1 millisecond') ELSE \"RateLimitBucket\".\"resetAt\" END,",
    '"updatedAt" = NOW()',
    'RETURNING "count", "resetAt"',
  ].join(" ")

  const rows = await prisma.$queryRawUnsafe<RateLimitRow[]>(
    sql,
    key,
    options.windowMs,
    options.limit + 1,
  )
  const row = rows[0]

  if (!row) {
    throw new Error("Persistent rate-limit store returned no result.")
  }

  cleanupCounter += 1
  if (cleanupCounter >= 256) {
    cleanupCounter = 0
    try {
      await prisma.rateLimitBucket.deleteMany({
        where: {
          resetAt: {
            lt: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
        },
      })
    } catch (error) {
      // Cleanup is best-effort; the actual rate-limit write has succeeded.
      console.warn("[rate-limit] Expired bucket cleanup failed", error)
    }
  }

  return {
    allowed: row.count <= options.limit,
    remaining: Math.max(0, options.limit - row.count),
    resetAt: new Date(row.resetAt),
  }
}
