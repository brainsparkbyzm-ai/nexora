export const ALLOWED_MEDIA_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const

// Keep below Vercel's 4.5MB request limit to leave room for multipart overhead.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024

export function isAllowedMediaFile(contentType: string, sizeBytes: number): boolean {
  return (
    (ALLOWED_MEDIA_MIME_TYPES as readonly string[]).includes(contentType) &&
    sizeBytes > 0 &&
    sizeBytes <= MAX_UPLOAD_BYTES
  )
}
