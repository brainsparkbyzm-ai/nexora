import { describe, expect, it } from "vitest"

import { PRIORITY_ARTICLE_REFRESHES } from "./priority-article-refresh"
import { canonicalArticleRedirectSlugs } from "../src/lib/articleRedirects"
import { PRIORITY_ARTICLE_REFRESHES_BATCH_TWO } from "./priority-article-refresh-batch-two"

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

	it("targets only canonical article slugs, never redirect aliases", () => {
		for (const article of PRIORITY_ARTICLE_REFRESHES) {
			expect(canonicalArticleRedirectSlugs, article.slug).not.toContain(article.slug)
		}
		expect(PRIORITY_ARTICLE_REFRESHES.map((article) => article.slug)).toContain(
			"ai-roi-how-to-measure-whether-your-ai-investment-is-paying-off",
		)
		expect(PRIORITY_ARTICLE_REFRESHES.map((article) => article.slug)).toContain(
			"zapier-vs-make-vs-n8n",
		)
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


describe("second batch of legacy article refreshes", () => {
	it("contains five unique canonical targets", () => {
		expect(PRIORITY_ARTICLE_REFRESHES_BATCH_TWO).toHaveLength(5)
		expect(
			new Set(PRIORITY_ARTICLE_REFRESHES_BATCH_TWO.map((article) => article.slug)).size,
		).toBe(5)
	})

	it("provides substantial, source-led content and relevant internal links", () => {
		for (const article of PRIORITY_ARTICLE_REFRESHES_BATCH_TWO) {
			expect(wordCount(article.content), article.slug).toBeGreaterThanOrEqual(850)
			expect(article.content).toContain("<h2>Frequently asked questions</h2>")
			expect(article.content).toContain("<h2>Further reading</h2>")
			expect(article.content.match(/href="https:\/\//g)?.length ?? 0).toBeGreaterThanOrEqual(2)
			expect(article.content.match(/href="\/articles\//g)?.length ?? 0).toBeGreaterThanOrEqual(2)
			expect(article.content).not.toContain('href="/articles/' + article.slug + '"')
			expect(canonicalArticleRedirectSlugs, article.slug).not.toContain(article.slug)
			expect(article.excerpt.length, article.slug).toBeGreaterThan(100)
			expect(article.seoTitle.length, article.slug).toBeLessThanOrEqual(60)
			expect(article.seoDescription.length, article.slug).toBeLessThanOrEqual(160)
		}
	})
})
