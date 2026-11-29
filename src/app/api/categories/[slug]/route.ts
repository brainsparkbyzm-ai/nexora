import { apiError, apiSuccess } from "@/lib/apiResponse"
import { enforceRequestRateLimit } from "@/lib/requestRateLimit"

export async function GET(
    request: Request,
    { params }: { params: Promise<{ slug: string }> },
) {
    const { slug } = await params
    const limited = enforceRequestRateLimit(request, `api-category:${slug.slice(0, 100)}`, { windowMs: 60_000, limit: 40 })
    if (limited) return limited

    const { findCategoryBySlug } = await import("@/repositories/categoryRepository")
    const category = await findCategoryBySlug(slug)
    if (!category) return apiError("Category not found.", 404)
    return apiSuccess(category)
}
