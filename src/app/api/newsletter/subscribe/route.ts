import type { NextRequest } from "next/server"
import { enforceSameOriginMutation } from "@/lib/requestSecurity"
import { apiError, apiRateLimited, apiSuccess } from "@/lib/apiResponse"
import { getClientIp } from "@/lib/rateLimit"
import { buildRateLimitKey, consumePersistentRateLimit } from "@/lib/persistentRateLimit"
import { subscribeToNewsletter } from "@/services/newsletterService"

export async function POST(request: NextRequest) {
	const originFailure = enforceSameOriginMutation(request)
	if (originFailure) return originFailure
	const ip = getClientIp(request.headers)
	try {
		const rateLimit = await consumePersistentRateLimit(
			buildRateLimitKey("newsletter-subscribe", ip),
			{ windowMs: 60_000, limit: 5 },
		)
		if (!rateLimit.allowed) {
			return apiRateLimited(Math.max(1, Math.ceil((rateLimit.resetAt.getTime() - Date.now()) / 1000)))
		}
	} catch (error) {
		console.error("[newsletter] Subscribe rate-limit check failed", error)
		return apiError("Newsletter sign-up is temporarily unavailable.", 503)
	}

	let body: unknown
	try {
		body = await request.json()
	} catch {
		return apiError("Invalid JSON body.")
	}

	const result = await subscribeToNewsletter(body)
	if (!result.success) return apiError(result.message, result.serviceUnavailable ? 503 : 422, result.fieldErrors)

	return apiSuccess({
		status: result.alreadySubscribed ? "already_subscribed" : "subscribed",
		message: result.message,
	})
}
