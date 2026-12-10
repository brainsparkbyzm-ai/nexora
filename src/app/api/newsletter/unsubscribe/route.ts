import type { NextRequest } from "next/server"
import { enforceSameOriginMutation } from "@/lib/requestSecurity"
import { apiError, apiRateLimited, apiSuccess } from "@/lib/apiResponse"
import { checkRateLimit, getClientIp } from "@/lib/rateLimit"
import { buildRateLimitKey, consumePersistentRateLimit } from "@/lib/persistentRateLimit"
import {
	isValidUnsubscribeToken,
	unsubscribeFromNewsletterToken,
} from "@/services/newsletterService"

function htmlPage(title: string, message: string, token?: string, status = 200) {
	const safeToken = token?.replace(/&/g, "&amp;").replace(/"/g, "&quot;") ?? ""
	const form = token
		? `<form method="post"><input type="hidden" name="token" value="${safeToken}"><button type="submit">Confirm unsubscribe</button></form>`
		: ""
	return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | NEXORA</title><body style="font-family:system-ui,sans-serif;max-width:560px;margin:12vh auto;padding:24px;line-height:1.6"><h1>${title}</h1><p>${message}</p>${form}<p><a href="/">Return to NEXORA</a></p></body></html>`, {
		status,
		headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
	})
}

export async function GET(request: NextRequest) {
	const ip = getClientIp(request.headers)
	const limit = checkRateLimit(`unsubscribe-preview:${ip}`, { windowMs: 60_000, limit: 30 })
	if (!limit.allowed) return apiRateLimited(Math.max(1, Math.ceil((limit.resetAt - Date.now()) / 1000)))

	const token = request.nextUrl.searchParams.get("token")
	if (!token || token.length > 1024 || !isValidUnsubscribeToken(token)) {
		return htmlPage("Invalid unsubscribe link", "This link is invalid. You can contact NEXORA if you need help.", undefined, 400)
	}

	// GET only shows a confirmation page. Email security scanners must not
	// unsubscribe a person merely by opening or prefetching their link.
	return htmlPage("Unsubscribe from NEXORA", "Confirm below if you no longer want to receive NEXORA newsletter emails.", token)
}

export async function POST(request: NextRequest) {
	const originFailure = enforceSameOriginMutation(request)
	if (originFailure) return originFailure
	const ip = getClientIp(request.headers)
	try {
		const limit = await consumePersistentRateLimit(
			buildRateLimitKey("newsletter-unsubscribe", ip),
			{ windowMs: 60_000, limit: 10 },
		)
		if (!limit.allowed) {
			return apiRateLimited(Math.max(1, Math.ceil((limit.resetAt.getTime() - Date.now()) / 1000)))
		}
	} catch (error) {
		console.error("[newsletter] Unsubscribe rate-limit check failed", error)
		return apiError("Unsubscribe confirmation is temporarily unavailable.", 503)
	}

	let token: string | null = null
	try {
		const contentType = request.headers.get("content-type") ?? ""
		if (contentType.includes("application/json")) {
			const body: unknown = await request.json()
			token = typeof (body as { token?: unknown })?.token === "string"
				? (body as { token: string }).token
				: null
		} else {
			const form = await request.formData()
			const value = form.get("token")
			token = typeof value === "string" ? value : null
		}
	} catch {
		return apiError("Invalid unsubscribe request.", 400)
	}

	if (!token || token.length > 1024) return apiError("A valid unsubscribe token is required.", 400)
	const result = await unsubscribeFromNewsletterToken(token)
	if (!result.success) return apiError("This unsubscribe link is invalid.", 400)

	return htmlPage("You are unsubscribed", "You will no longer receive NEXORA newsletter emails.")
}
