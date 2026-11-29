import { apiError, apiSuccess } from "@/lib/apiResponse"
import { requireRole } from "@/lib/auth"
import { listCategories } from "@/repositories/categoryRepository"
import { prisma } from "@/lib/prisma"
import { slugify } from "@/lib/utils"
import type { NextRequest } from "next/server"

export async function GET() {
	const categories = await listCategories()
	return apiSuccess(categories)
}

export async function POST(request: NextRequest) {
	const session = await requireRole("ADMIN")

	if (!session) {
		return apiError("Unauthorized. Admin role is required.", 401)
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