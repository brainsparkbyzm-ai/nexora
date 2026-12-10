import { isIP } from "node:net"

/**
 * Vercel overwrites x-real-ip with the connecting client's address.
 * Do not trust caller-controlled headers such as cf-connecting-ip or
 * arbitrary X-Forwarded-For values unless a trusted proxy is configured.
 */
type Bucket = { count: number; resetAt: number }

const buckets = new Map<string, Bucket>()
const MAX_BUCKETS = 10_000
let callsSinceCleanup = 0

export type RateLimitResult = { allowed: boolean; remaining: number; resetAt: number }

function pruneBuckets(now: number) {
  for (const [bucketKey, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(bucketKey)
  }

  if (buckets.size >= MAX_BUCKETS) {
    const toRemove = Math.max(1, Math.ceil(MAX_BUCKETS * 0.1))
    let removed = 0
    for (const bucketKey of buckets.keys()) {
      buckets.delete(bucketKey)
      removed += 1
      if (removed >= toRemove) break
    }
  }
}

export function checkRateLimit(
  key: string,
  options: { limit: number; windowMs: number },
): RateLimitResult {
  const now = Date.now()

  callsSinceCleanup += 1
  if (callsSinceCleanup >= 128 || buckets.size >= MAX_BUCKETS) {
    callsSinceCleanup = 0
    pruneBuckets(now)
  }

  const existing = buckets.get(key)
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + options.windowMs
    buckets.set(key, { count: 1, resetAt })
    return { allowed: true, remaining: options.limit - 1, resetAt }
  }

  if (existing.count >= options.limit) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt }
  }

  existing.count++
  return { allowed: true, remaining: options.limit - existing.count, resetAt: existing.resetAt }
}

/**
 * On this Vercel-hosted application, x-real-ip is platform-provided and
 * corresponds to the client IP. Ignore cf-connecting-ip and x-forwarded-for:
 * neither is configured as a trusted proxy source for this deployment.
 */
export function getClientIp(headers: Headers): string {
  const candidate = headers.get("x-real-ip")?.trim() || ""
  return candidate && isIP(candidate) ? candidate : "unknown"
}
