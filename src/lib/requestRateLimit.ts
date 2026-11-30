import { apiRateLimited } from "@/lib/apiResponse"
import { checkRateLimit, getClientIp } from "@/lib/rateLimit"

export function enforceRequestRateLimit(
  request: Request,
  key: string,
  options: { limit: number; windowMs: number },
) {
  const ip = getClientIp(request.headers)
  const result = checkRateLimit(`${key}:${ip}`, options)
  if (result.allowed) return null

  const retryAfter = Math.max(1, Math.ceil((result.resetAt - Date.now()) / 1000))
  return apiRateLimited(retryAfter)
}
