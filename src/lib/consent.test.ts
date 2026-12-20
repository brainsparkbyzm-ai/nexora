import { describe, expect, it } from "vitest"

import {
	CONSENT_STORAGE_KEY,
	CONSENT_VERSION,
	hasAnalyticsConsent,
} from "./consent"

describe("analytics consent", () => {
	it("uses the shared NEXORA consent storage key and version", () => {
		expect(CONSENT_STORAGE_KEY).toBe("nexora_cookie_consent")
		expect(CONSENT_VERSION).toBe("1.1")
	})

	it("accepts an explicit opt-in saved by the current consent UI", () => {
		expect(
			hasAnalyticsConsent(
				JSON.stringify({ version: CONSENT_VERSION, choice: "accepted" }),
			),
		).toBe(true)
	})

	it("does not treat a rejection as analytics consent", () => {
		expect(
			hasAnalyticsConsent(
				JSON.stringify({ version: CONSENT_VERSION, choice: "rejected" }),
			),
		).toBe(false)
	})

	it("does not reuse consent saved by an older UI version", () => {
		expect(
			hasAnalyticsConsent(
				JSON.stringify({ version: "1.0", choice: "accepted" }),
			),
		).toBe(false)
	})

	it("fails closed for missing or malformed values", () => {
		expect(hasAnalyticsConsent(null)).toBe(false)
		expect(hasAnalyticsConsent("not-json")).toBe(false)
	})
})
