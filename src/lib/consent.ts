export const CONSENT_STORAGE_KEY = "nexora_cookie_consent"
export const CONSENT_VERSION = "1.1"

/**
 * Return true only for an explicit analytics opt-in saved by the current
 * consent UI version. Invalid or outdated values require a fresh choice.
 */
export function hasAnalyticsConsent(value: string | null): boolean {
	if (!value) return false

	try {
		const parsed = JSON.parse(value) as {
			version?: unknown
			choice?: unknown
		}

		return parsed.version === CONSENT_VERSION && parsed.choice === "accepted"
	} catch {
		return false
	}
}
