import type { NextRequest } from "next/server"
import { apiError, apiSuccess } from "@/lib/apiResponse"
import { enforceRequestRateLimit } from "@/lib/requestRateLimit"
import { requireRole } from "@/lib/auth"
import { getSiteSettings, upsertSiteSettings } from "@/services/settingsService"
import { z } from "zod/v3"

export async function GET(request: NextRequest) {
	const limited = enforceRequestRateLimit(request, "api-settings", { windowMs: 60_000, limit: 60 })
	if (limited) return limited
	const settings = await getSiteSettings()
	return apiSuccess(settings)
}

const settingsSchema = z.object({
	siteName: z.string().trim().min(1).max(100).optional(),
	description: z.string().max(500).optional(),
	defaultSeoTitle: z.string().max(70).optional(),
	defaultSeoDescription: z.string().max(200).optional(),
	socialLinks: z.record(z.string(), z.string().url().max(2048).refine((value) => value.startsWith("https://") || value.startsWith("http://"))).refine((value) => Object.keys(value).length <= 20).optional(),
	newsletterEnabled: z.boolean().optional(),
	adsEnabled: z.boolean().optional(),
	affiliateEnabled: z.boolean().optional(),
}).strict()

export async function PUT(request: NextRequest) {
	const session = await requireRole("ADMIN")
	if (!session) return apiError("Unauthorized. Admin role or higher is required.", 401)

	let body: Record<string, unknown>
	try {
		body = await request.json()
	} catch {
		return apiError("Invalid JSON body.")
	}

	const parsed = settingsSchema.safeParse(body)
	if (!parsed.success) {
		return apiError("Invalid settings payload.", 400, parsed.error.flatten().fieldErrors)
	}

	const settings = await upsertSiteSettings(parsed.data)
	return apiSuccess(settings)
}
