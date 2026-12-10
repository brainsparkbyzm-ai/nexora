import { apiError, apiRateLimited, apiSuccess } from "@/lib/apiResponse"
import { enforceSameOriginMutation } from "@/lib/requestSecurity"
import { checkRateLimit, getClientIp } from "@/lib/rateLimit"
import { requireRole } from "@/lib/auth"
import { listCategories } from "@/repositories/categoryRepository"
import { prisma } from "@/lib/prisma"
import { slugify } from "@/lib/utils"
import { buildRateLimitKey, consumePersistentRateLimit } from "@/lib/persistentRateLimit"
import type { NextRequest } from "next/server"

export async function GET(request: NextRequest) {
	const ip = getClientIp(request.headers)
	const rateLimit = checkRateLimit(`categories:${ip}`, { windowMs: 60_000, limit: 60 })
	if (!rateLimit.allowed) return apiRateLimited(Math.max(1, Math.ceil((rateLimit.resetAt - Date.now()) / 1000)))

	const categories = await listCategories()
	return apiSuccess(categories)
}

export async function POST(request: NextRequest) {
	const originFailure = enforceSameOriginMutation(request)
	if (originFailure) return originFailure
	const session = await requireRole("ADMIN")

	if (!session) {
		return apiError("Unauthorized. Admin role is required.", 401)
	}

	try {
		const limit = await consumePersistentRateLimit(buildRateLimitKey("category-create", session.sub), { windowMs: 60_000, limit: 10 })
		if (!limit.allowed) return apiRateLimited(Math.max(1, Math.ceil((limit.resetAt.getTime() - Date.now()) / 1000)))
	} catch (error) {
		console.error("[categories] Rate-limit check failed", error)
		return apiError("Category creation is temporarily unavailable.", 503)
	}

	let body: unknown

	try {
		body = await request.json()
	} catch {
		return apiError("Invalid JSON body.")
	}

	if (!body || typeof body !== "object" || Array.isArray(body)) {
		return apiError("Invalid category payload.")
	}
	const input = body as { name?: unknown; description?: unknown }
	const name = typeof input.name === "string" ? input.name.trim() : ""
	const description = typeof input.description === "string" ? input.description.trim() : ""
	if (!name) return apiError("name is required.")
	if (name.length > 80 || description.length > 500) {
		return apiError("Category name or description exceeds the allowed length.", 400)
	}

	const category = await prisma.category.create({
		data: {
			name,
			slug: slugify(name),
			description,
		},
	})

	return apiSuccess(category, 201)
}