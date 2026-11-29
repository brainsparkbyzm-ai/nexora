import type { NextRequest } from "next/server"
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
import {
	checkRateLimit,
	getClientIp,
} from "@/lib/rateLimit"

function matchesImageSignature(contentType: string, buffer: Buffer): boolean {
	if (contentType === "image/jpeg") {
		return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
	}
	if (contentType === "image/png") {
		return buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
	}
	if (contentType === "image/webp") {
		return buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP"
	}
	if (contentType === "image/avif") {
		const brand = buffer.length >= 12 ? buffer.toString("ascii", 8, 12) : ""
		return buffer.toString("ascii", 4, 8) === "ftyp" && (brand === "avif" || brand === "avis")
	}
	return false
}

export async function POST(request: NextRequest) {
	const session = await requireRole("ADMIN")

	if (!session) {
		return apiError(
			"Unauthorized. Admin role is required.",
			401,
		)
	}

	const ip = getClientIp(request.headers)

	const rateLimit = checkRateLimit(
		`media-upload:${session.sub}:${ip}`,
		{
			windowMs: 60_000,
			limit: 20,
		},
	)

	if (!rateLimit.allowed) {
		const retryAfter = Math.max(
			1,
			Math.ceil(
				(rateLimit.resetAt - Date.now()) / 1000,
			),
		)

		return apiRateLimited(retryAfter)
	}

	let formData: FormData

	try {
		formData = await request.formData()
	} catch {
		return apiError("Invalid multipart form data.")
	}

	const file = formData.get("file")
	const alt = String(
		formData.get("altText") ?? "",
	).trim()

	if (!(file instanceof File)) {
		return apiError("A file is required.")
	}

	if (!isAllowedMediaFile(file.type, file.size)) {
		const maxMb = Math.round(
			MAX_UPLOAD_BYTES / (1024 * 1024),
		)

		return apiError(
			`Unsupported file type or file too large (max ${maxMb}MB).`,
		)
	}

	if (!alt) {
		return apiError(
			"Alt text is required for editorial images.",
		)
	}

	if (alt.length > 300) return apiError("Alt text must be 300 characters or fewer.", 400)
	if (file.name.length > 255) return apiError("File name is too long.", 400)

	try {
		const buffer = Buffer.from(await file.arrayBuffer())
		if (!matchesImageSignature(file.type, buffer)) {
			return apiError("The file contents do not match the selected image type.", 415)
		}

		const uploaded = await uploadMedia({
			buffer,
			contentType: file.type,
			filename: file.name,
		})

		const media = await prisma.media.create({
			data: {
				url: uploaded.url,
				type: file.type,
				alt,
				title: file.name,
			},
		})

		return apiSuccess(media, 201)
	} catch (error) {
		return apiError(
			error instanceof Error
				? error.message
				: "Failed to upload media.",
			500,
		)
	}
}