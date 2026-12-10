import type { NextRequest } from "next/server"
import { enforceSameOriginMutation } from "@/lib/requestSecurity"
import { apiError, apiRateLimited, apiSuccess } from "@/lib/apiResponse"
import { checkRateLimit, getClientIp } from "@/lib/rateLimit"
import { requireRole } from "@/lib/auth"
import { listToolsDirectory } from "@/services/toolService"
import { prisma } from "@/lib/prisma"
import { slugify } from "@/lib/utils"
import { buildRateLimitKey, consumePersistentRateLimit } from "@/lib/persistentRateLimit"

export async function GET(request: NextRequest) {
	const ip = getClientIp(request.headers)
	const rateLimit = checkRateLimit(`tools-directory:${ip}`, { windowMs: 60_000, limit: 60 })
	if (!rateLimit.allowed) return apiRateLimited(Math.max(1, Math.ceil((rateLimit.resetAt - Date.now()) / 1000)))

	const params = request.nextUrl.searchParams

	const result = await listToolsDirectory({
		categorySlug: params.get("category")?.slice(0, 100) ?? undefined,
		featuredOnly: params.get("featured") === "true",
		page: Math.min(1000, Math.max(1, Math.floor(Number(params.get("page") ?? "1") || 1))),
		pageSize: Math.min(50, Math.max(1, Math.floor(Number(params.get("pageSize") ?? "20") || 20))),
	})

	return apiSuccess(result)
}

export async function POST(request: NextRequest) {
	const originFailure = enforceSameOriginMutation(request)
	if (originFailure) return originFailure
	const session = await requireRole("ADMIN")

	if (!session) {
		return apiError("Unauthorized. Admin role is required.", 401)
	}

	try {
		const limit = await consumePersistentRateLimit(buildRateLimitKey("tool-create", session.sub), { windowMs: 60_000, limit: 10 })
		if (!limit.allowed) return apiRateLimited(Math.max(1, Math.ceil((limit.resetAt.getTime() - Date.now()) / 1000)))
	} catch (error) {
		console.error("[tools] Rate-limit check failed", error)
		return apiError("Tool creation is temporarily unavailable.", 503)
	}

	let body: Record<string, unknown>

	try {
		body = await request.json()
	} catch {
		return apiError("Invalid JSON body.")
	}

	if (!body || typeof body !== "object" || Array.isArray(body)) {
		return apiError("Invalid tool payload.", 400)
	}

	const name = typeof body.name === "string" ? body.name.trim() : ""
	const categoryId =
		typeof body.categoryId === "string" ? body.categoryId.trim() : ""
	const websiteUrl =
		typeof body.websiteUrl === "string" ? body.websiteUrl.trim() : ""

	if (!name || !categoryId || !websiteUrl) {
		return apiError(
			"name, categoryId and websiteUrl are required.",
		)
	}

	if (name.length > 120 || categoryId.length > 128 || websiteUrl.length > 2048) {
		return apiError("Tool name, category or website URL exceeds the allowed length.", 400)
	}
	try {
		const parsedWebsite = new URL(websiteUrl)
		if (parsedWebsite.protocol !== "https:" && parsedWebsite.protocol !== "http:") {
			return apiError("websiteUrl must use http or https.", 400)
		}
	} catch {
		return apiError("websiteUrl must be a valid URL.", 400)
	}
	if (typeof body.description === "string" && body.description.length > 5000) {
		return apiError("Description is too long.", 400)
	}
	if (typeof body.affiliateUrl === "string" && body.affiliateUrl.length > 2048) {
		return apiError("Affiliate URL is too long.", 400)
	}
	if (body.affiliateUrl !== undefined && body.affiliateUrl !== null && body.affiliateUrl !== "") {
		if (typeof body.affiliateUrl !== "string") return apiError("Affiliate URL must be a valid URL.", 400)
		try {
			const affiliateUrl = new URL(body.affiliateUrl)
			if (affiliateUrl.protocol !== "https:" && affiliateUrl.protocol !== "http:") {
				return apiError("Affiliate URL must use http or https.", 400)
			}
		} catch {
			return apiError("Affiliate URL must be a valid URL.", 400)
		}
	}
	for (const field of ["pros", "cons", "features"] as const) {
		const value = body[field]
		if (value !== undefined && (!Array.isArray(value) || value.length > 30 || value.some((item) => typeof item !== "string" || item.length > 300))) {
			return apiError(`${field} must contain at most 30 short text items.`, 400)
		}
	}

	const tool = await prisma.tool.create({
		data: {
			name,
			slug: slugify(name),
			categoryId,
			websiteUrl,
			description:
				typeof body.description === "string"
					? body.description
					: "",
			pricing:
				typeof body.pricing === "string"
					? body.pricing
					: null,
			affiliateUrl:
				typeof body.affiliateUrl === "string"
					? body.affiliateUrl
					: null,
			pros: Array.isArray(body.pros) ? body.pros : [],
			cons: Array.isArray(body.cons) ? body.cons : [],
			features: Array.isArray(body.features)
				? body.features
				: [],
		},
	})

	return apiSuccess(tool, 201)
}