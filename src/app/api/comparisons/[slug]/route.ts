import { apiError, apiSuccess } from "@/lib/apiResponse"
import { enforceRequestRateLimit } from "@/lib/requestRateLimit"
import { getComparison } from "@/services/toolService"

export async function GET(
    request: Request,
    { params }: { params: Promise<{ slug: string }> },
) {
    const { slug } = await params
    const limited = enforceRequestRateLimit(request, `api-comparison:${slug.slice(0, 100)}`, { windowMs: 60_000, limit: 40 })
    if (limited) return limited

    const comparison = await getComparison(slug)
    if (!comparison) return apiError("Comparison not found.", 404)
    return apiSuccess(comparison)
}
