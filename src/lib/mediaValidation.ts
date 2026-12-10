import sharp from "sharp"

export function matchesImageSignature(contentType: string, buffer: Buffer): boolean {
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
    return buffer.length >= 12 && buffer.toString("ascii", 4, 8) === "ftyp" && (brand === "avif" || brand === "avis")
  }
  return false
}

/**
 * Fully decode and re-encode uploads. A matching magic-byte prefix alone is
 * not enough: it can be forged or followed by arbitrary trailing content.
 * Re-encoding to WebP strips untrusted metadata and trailing payloads. The
 * pixel cap also helps prevent decompression-bomb uploads.
 */
export async function normalizeImageBuffer(
  contentType: string,
  buffer: Buffer,
): Promise<Buffer> {
  if (!matchesImageSignature(contentType, buffer)) {
    throw new Error("Image signature does not match the declared MIME type.")
  }

  const formatsByMime: Record<string, string[]> = {
    "image/jpeg": ["jpeg"],
    "image/png": ["png"],
    "image/webp": ["webp"],
    "image/avif": ["avif", "heif"],
  }
  const acceptedFormats = formatsByMime[contentType]
  if (!acceptedFormats) throw new Error("Unsupported image format.")

  const options = {
    failOn: "warning" as const,
    limitInputPixels: 25_000_000,
  }

  const metadata = await sharp(buffer, options).metadata()
  if (
    !metadata.format ||
    !acceptedFormats.includes(metadata.format) ||
    !metadata.width ||
    !metadata.height
  ) {
    throw new Error("Image could not be safely decoded.")
  }

  const normalized = await sharp(buffer, options)
    .rotate()
    .webp({ quality: 88, effort: 4 })
    .toBuffer()

  if (
    normalized.length < 12 ||
    normalized.toString("ascii", 0, 4) !== "RIFF" ||
    normalized.toString("ascii", 8, 12) !== "WEBP"
  ) {
    throw new Error("Image normalization failed.")
  }

  return normalized
}
