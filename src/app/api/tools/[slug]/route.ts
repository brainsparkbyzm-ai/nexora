import { apiError, apiSuccess } from "@/lib/apiResponse"
import { enforceRequestRateLimit } from "@/lib/requestRateLimit"
import { getToolReview } from "@/services/toolService"

export async function GET(
    request: Request,
    { params }: { params: Promise<{ slug: string }> },
) {
    const { slug } = await params
    const limited = enforceRequestRateLimit(request, `api-tool:${slug.slice(0, 100)}`, { windowMs: 60_000, limit: 30 })
    if (limited) return limited

    const tool = await getToolReview(slug)
    if (!tool) return apiError("Tool not found.", 404)
    return apiSuccess(tool)
}
