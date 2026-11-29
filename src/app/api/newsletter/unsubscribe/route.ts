import type { NextRequest } from "next/server"
import { apiError, apiSuccess } from "@/lib/apiResponse"
import { unsubscribeFromNewsletterToken } from "@/services/newsletterService"

async function unsubscribe(token: string | null) {
	if (!token) return apiError("A valid unsubscribe token is required.", 400)

	const result = await unsubscribeFromNewsletterToken(token)
	if (!result.success) return apiError("This unsubscribe link is invalid or expired.", 400)

	return apiSuccess({ status: "unsubscribed" })
}

export async function GET(request: NextRequest) {
	return unsubscribe(request.nextUrl.searchParams.get("token"))
}

export async function POST(request: NextRequest) {
	let body: unknown
	try {
		body = await request.json()
	} catch {
		return apiError("Invalid JSON body.")
	}

	const token = typeof (body as { token?: unknown })?.token === "string"
		? (body as { token: string }).token
		: null

	return unsubscribe(token)
}
