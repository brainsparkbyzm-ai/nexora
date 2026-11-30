import { isIP } from "node:net"

/**
 * Best-effort fixed-window limiter. State is local to each server instance;
 * production deployments with multiple instances must use a shared store.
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

  // Keep memory bounded even during sustained high-cardinality traffic.
  // Oldest buckets are discarded first; shared storage is still required
  // for consistent limits across serverless instances.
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

  existing.count += 1
  return { allowed: true, remaining: options.limit - existing.count, resetAt: existing.resetAt }
}

/**
 * Trust only edge-provided client IP headers. X-Forwarded-For is ignored
 * because its left-most value can be supplied by the client.
 */
export function getClientIp(headers: Headers): string {
  const candidate = headers.get("cf-connecting-ip")?.trim()
    || headers.get("x-real-ip")?.trim()
    || ""
  return candidate && isIP(candidate) ? candidate : "unknown"
}
