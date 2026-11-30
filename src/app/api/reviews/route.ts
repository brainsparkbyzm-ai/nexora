import type { NextRequest } from "next/server"
import { apiRateLimited, apiSuccess } from "@/lib/apiResponse"
import { checkRateLimit, getClientIp } from "@/lib/rateLimit"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
	const ip = getClientIp(request.headers)
	const rateLimit = checkRateLimit(`reviews:${ip}`, { windowMs: 60_000, limit: 30 })
	if (!rateLimit.allowed) return apiRateLimited(Math.max(1, Math.ceil((rateLimit.resetAt - Date.now()) / 1000)))

	const reviews = await prisma.review.findMany({
		include: { tool: { select: { name: true, slug: true } } },
		orderBy: { createdAt: "desc" },
		take: 50,
	})
	return apiSuccess(reviews)
}
