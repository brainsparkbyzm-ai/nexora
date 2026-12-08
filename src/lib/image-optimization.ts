/**
 * Keep Next.js image optimization enabled only for local assets and remote
 * hosts explicitly allowed by next.config.mjs. Unknown remote hosts retain
 * direct delivery so existing images do not start failing at runtime.
 */
export function shouldOptimizeImageSource(
	source: unknown,
): boolean {
	if (typeof source !== "string") return true
	const src = source

	if (!/^https?:\/\//i.test(src)) return true

	try {
		const hostname = new URL(src).hostname.toLowerCase()
		return (
			hostname === "images.unsplash.com" ||
			hostname === "cdn.nexora.ai" ||
			hostname.endsWith(".r2.dev") ||
			/(^|\.)s3\.[a-z0-9-]+\.amazonaws\.com$/.test(hostname)
		)
	} catch {
		return false
	}
}
