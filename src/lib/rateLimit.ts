import { isIP } from "node:net"

/**
 * Best-effort fixed-window limiter. In-memory state is per server instance;
 * production deployments with multiple instances should use a shared store.
 */
type Bucket = { count: number; resetAt: number }

const buckets = new Map<string, Bucket>()
const MAX_BUCKETS_BEFORE_CLEANUP = 10_000

export type RateLimitResult = { allowed: boolean; remaining: number; resetAt: number }

export function checkRateLimit(
  key: string,
  options: { limit: number; windowMs: number },
): RateLimitResult {
  const now = Date.now()
  if (buckets.size > MAX_BUCKETS_BEFORE_CLEANUP) {
    for (const [bucketKey, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(bucketKey)
    }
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

  existing.count += 1
  return { allowed: true, remaining: options.limit - existing.count, resetAt: existing.resetAt }
}

/**
 * Only trust edge-provided client IP headers. X-Forwarded-For is deliberately
 * ignored because clients can spoof its left-most value and proxy chains make
 * selecting an address ambiguous.
 */
export function getClientIp(headers: Headers): string {
  const candidate = headers.get("cf-connecting-ip")?.trim()
    || headers.get("x-real-ip")?.trim()
    || ""
  return candidate && isIP(candidate) ? candidate : "unknown"
}
