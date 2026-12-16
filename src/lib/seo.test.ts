import { describe, expect, it } from "vitest"

import { articleSchema, buildMetadata, serializeJsonLd, softwareApplicationSchema } from "./seo"

describe("buildMetadata canonical URLs", () => {
	it("uses the public HTTPS www origin for generated paths", () => {
		const metadata = buildMetadata({
			title: "Tool profile",
			description: "A concise product overview.",
			path: "/tools/example",
		})

		expect(metadata.alternates?.canonical).toBe(
			"https://www.nexorahub.space/tools/example",
		)
	})

	it("removes repeated brand suffixes before the root title template", () => {
		const metadata = buildMetadata({
			title: "10 AI Workflows to Save Time Every Week | NEXORA | NEXORA",
			description: "A practical workflow guide.",
			path: "/articles/10-ai-workflows-that-can-save-you-hours-every-week",
		})

		expect(metadata.title).toBe("10 AI Workflows to Save Time Every Week")
		expect(metadata.openGraph?.title).toBe("10 AI Workflows to Save Time Every Week")
		expect(metadata.twitter?.title).toBe("10 AI Workflows to Save Time Every Week")
	})

	it("normalizes custom canonical hosts and strips URL credentials", () => {
		const metadata = buildMetadata({
			title: "Tool profile",
			description: "A concise product overview.",
			path: "/tools/example",
			canonicalUrl: "https://user:secret@preview.example/custom-path?ref=preview",
		})

		expect(metadata.alternates?.canonical).toBe(
			"https://www.nexorahub.space/custom-path?ref=preview",
		)
		expect(metadata.openGraph?.url).toBe(
			"https://www.nexorahub.space/custom-path?ref=preview",
		)
	})
})

describe("serializeJsonLd", () => {
	it("escapes script-closing content from untrusted strings", () => {
		const serialized = serializeJsonLd({
			name: "</script><script>alert(1)</script>",
		})

		expect(serialized).not.toContain("</script>")
		expect(serialized).toContain("\\u003c/script\\u003e")
	})

	it("escapes ampersands and JavaScript line separators", () => {
		const serialized = serializeJsonLd({ value: "A & B" + String.fromCharCode(0x2028) })

		expect(serialized).toContain("\\u0026")
		expect(serialized).toContain("\\u2028")
	})
})

describe("articleSchema", () => {
	it("marks the shared editorial team as an organization author", () => {
		const schema = articleSchema({
			title: "Example article",
			excerpt: "A clear summary.",
			slug: "example-article",
			updatedAt: new Date("2026-12-16T00:00:00.000Z"),
			authorName: "NEXORA Editorial Team",
			authorType: "Organization",
			categoryName: "AI",
		})

		expect(schema.author).toEqual({
			"@type": "Organization",
			name: "NEXORA Editorial Team",
		})
	})
})

describe("softwareApplicationSchema", () => {
	it("does not publish aggregate ratings without a verified rating count", () => {
		const schema = softwareApplicationSchema({
			name: "Example tool",
			description: "A neutral product description.",
			rating: null,
		})

		expect(schema["@type"]).toBe("SoftwareApplication")
		expect(schema).not.toHaveProperty("aggregateRating")
	})
})
