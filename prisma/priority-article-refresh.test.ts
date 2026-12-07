import { describe, expect, it } from "vitest"

import { PRIORITY_ARTICLE_REFRESHES } from "./priority-article-refresh"

function wordCount(html: string): number {
	return html
		.replace(/<[^>]*>/g, " ")
		.replace(/&nbsp;/gi, " ")
		.replace(/&amp;/gi, "&")
		.replace(/\s+/g, " ")
		.trim()
		.split(" ")
		.filter(Boolean).length
}

describe("priority article refresh data", () => {
	it("contains five unique live article targets", () => {
		expect(PRIORITY_ARTICLE_REFRESHES).toHaveLength(5)
		expect(new Set(PRIORITY_ARTICLE_REFRESHES.map((article) => article.slug)).size).toBe(5)
	})

	it("provides source-led, substantial content for each target", () => {
		for (const article of PRIORITY_ARTICLE_REFRESHES) {
			expect(wordCount(article.content), article.slug).toBeGreaterThanOrEqual(850)
			expect(article.content).toContain("<h2>Frequently asked questions</h2>")
			expect(article.content).toContain("<h2>Further reading</h2>")
			expect(article.content.match(/<a href="https:\/\//g)?.length ?? 0).toBeGreaterThanOrEqual(2)
			expect(article.readingTime).toBeGreaterThanOrEqual(4)
		}
	})

	it("keeps search metadata within practical snippet limits", () => {
		for (const article of PRIORITY_ARTICLE_REFRESHES) {
			expect(article.excerpt.length, article.slug).toBeGreaterThan(100)
			expect(article.seoTitle.length, article.slug).toBeLessThanOrEqual(60)
			expect(article.seoDescription.length, article.slug).toBeLessThanOrEqual(160)
		}
	})
})
