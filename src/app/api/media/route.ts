import type { NextRequest } from "next/server"
import { enforceSameOriginMutation } from "@/lib/requestSecurity"
import { normalizeImageBuffer } from "@/lib/mediaValidation"
import {
  apiError,
  apiSuccess,
  apiRateLimited,
} from "@/lib/apiResponse"
import { requireRole } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import {
  uploadMedia,
  isAllowedMediaFile,
  MAX_UPLOAD_BYTES,
} from "@/lib/storage"
import { getClientIp } from "@/lib/rateLimit"
import {
  buildRateLimitKey,
  consumePersistentRateLimit,
} from "@/lib/persistentRateLimit"

export async function POST(request: NextRequest) {
  const originFailure = enforceSameOriginMutation(request)
  if (originFailure) return originFailure
  const session = await requireRole("ADMIN")

  if (!session) {
    return apiError("Unauthorized. Admin role is required.", 401)
  }

  const ip = getClientIp(request.headers)

  try {
    const rateLimit = await consumePersistentRateLimit(
      buildRateLimitKey("media-upload", session.sub + ":" + ip),
      { windowMs: 60_000, limit: 20 },
    )

    if (!rateLimit.allowed) {
      const retryAfter = Math.max(
        1,
        Math.ceil((rateLimit.resetAt.getTime() - Date.now()) / 1000),
      )
      return apiRateLimited(retryAfter)
    }
  } catch (error) {
    console.error("[media] Persistent rate-limit check failed", error)
    return apiError("Media uploads are temporarily unavailable.", 503)
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return apiError("Invalid multipart form data.")
  }

  const file = formData.get("file")
  const alt = String(formData.get("altText") ?? "").trim()

  if (!(file instanceof File)) {
    return apiError("A file is required.")
  }

  if (!isAllowedMediaFile(file.type, file.size)) {
    const maxMb = Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))
    return apiError(
      "Unsupported file type or file too large (max " + maxMb + "MB).",
      400,
    )
  }

  if (!alt) {
    return apiError("Alt text is required for editorial images.")
  }

  if (alt.length > 300) return apiError("Alt text must be 300 characters or fewer.", 400)
  if (file.name.length > 255) return apiError("File name is too long.", 400)

  try {
    const sourceBuffer = Buffer.from(await file.arrayBuffer())
    let normalizedBuffer: Buffer

    try {
      normalizedBuffer = await normalizeImageBuffer(file.type, sourceBuffer)
    } catch {
      return apiError("The uploaded file is not a valid, safely decodable image.", 415)
    }

    if (normalizedBuffer.length > MAX_UPLOAD_BYTES) {
      return apiError("The normalized image is too large (max 4MB).", 413)
    }

    const uploaded = await uploadMedia({
      buffer: normalizedBuffer,
      contentType: "image/webp",
    })

    const media = await prisma.media.create({
      data: {
        url: uploaded.url,
        type: "image/webp",
        alt,
        title: file.name,
      },
    })

    return apiSuccess(media, 201)
  } catch (error) {
    console.error("[media] Upload or database write failed", error)
    return apiError("Failed to upload media. Please try again.", 500)
  }
}
