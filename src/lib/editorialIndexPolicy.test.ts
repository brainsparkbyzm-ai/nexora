import { describe, expect, it } from "vitest"
import {
	isArticleIndexEligible,
	quarantinedArticleSlugs,
} from "./editorialIndexPolicy"

describe("editorial index policy", () => {
	it("contains 40 unique quarantined template articles", () => {
		expect(quarantinedArticleSlugs).toHaveLength(40)
		expect(new Set(quarantinedArticleSlugs).size).toBe(40)
	})

	it("keeps each quarantined article out of index eligibility", () => {
		for (const slug of quarantinedArticleSlugs) {
			expect(isArticleIndexEligible(slug)).toBe(false)
		}
	})

	it("does not block unrelated editorial pages", () => {
		expect(isArticleIndexEligible("zapier-vs-make-vs-n8n")).toBe(true)
		expect(isArticleIndexEligible("ai-agents-explained-2026")).toBe(true)
	})
})
