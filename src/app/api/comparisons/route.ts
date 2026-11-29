import type { NextRequest } from "next/server"
import { apiRateLimited, apiSuccess } from "@/lib/apiResponse"
import { checkRateLimit, getClientIp } from "@/lib/rateLimit"
import { listAllComparisons } from "@/services/toolService"

export async function GET(request: NextRequest) {
	const ip = getClientIp(request.headers)
	const rateLimit = checkRateLimit(`comparisons:${ip}`, { windowMs: 60_000, limit: 30 })
	if (!rateLimit.allowed) return apiRateLimited(Math.max(1, Math.ceil((rateLimit.resetAt - Date.now()) / 1000)))

	const comparisons = await listAllComparisons()
	return apiSuccess(comparisons)
}
