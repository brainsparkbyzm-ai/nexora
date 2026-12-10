import type { NextRequest } from "next/server"
import { enforceSameOriginMutation } from "@/lib/requestSecurity"
import { apiError, apiRateLimited, apiSuccess } from "@/lib/apiResponse"
import { resolveAffiliateClick } from "@/services/toolService"
import { getClientIp } from "@/lib/rateLimit"
import { buildRateLimitKey, consumePersistentRateLimit } from "@/lib/persistentRateLimit"

export async function POST(request: NextRequest) {
	const originFailure = enforceSameOriginMutation(request)
	if (originFailure) return originFailure
	const ip = getClientIp(request.headers)
	try {
		const limit = await consumePersistentRateLimit(
			buildRateLimitKey("affiliate-click", ip),
			{ windowMs: 60_000, limit: 30 },
		)
		if (!limit.allowed) {
			return apiRateLimited(Math.max(1, Math.ceil((limit.resetAt.getTime() - Date.now()) / 1000)))
		}
	} catch (error) {
		console.error("[affiliate-click] Rate-limit check failed", error)
		return apiError("Click tracking is temporarily unavailable.", 503)
	}

	let body: unknown
	try {
		body = await request.json()
	} catch {
		return apiError("Invalid JSON body.")
	}
	const toolId = typeof (body as { toolId?: unknown })?.toolId === "string" ? (body as { toolId: string }).toolId : ""
	const source = typeof (body as { source?: unknown })?.source === "string" ? (body as { source: string }).source : undefined
	if (!toolId || toolId.length > 128 || !/^[A-Za-z0-9_-]+$/.test(toolId)) return apiError("A valid toolId is required.", 400)
	if (source !== undefined && (source.length > 80 || /[\r\n\0]/.test(source))) return apiError("Invalid click source.", 400)

	await resolveAffiliateClick(toolId, source)
	return apiSuccess({ status: "tracked" })
}
