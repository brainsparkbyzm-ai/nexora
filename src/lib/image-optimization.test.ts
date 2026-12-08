import { describe, expect, it } from "vitest"

import { shouldOptimizeImageSource } from "./image-optimization"

describe("shouldOptimizeImageSource", () => {
	it("allows local and explicitly configured remote image sources", () => {
		expect(shouldOptimizeImageSource("/images/article-cover.webp")).toBe(true)
		expect(shouldOptimizeImageSource("https://images.unsplash.com/photo-123")).toBe(true)
		expect(shouldOptimizeImageSource("https://cdn.nexora.ai/cover.webp")).toBe(true)
		expect(shouldOptimizeImageSource("https://nexora.s3.us-east-2.amazonaws.com/cover.webp")).toBe(true)
		expect(shouldOptimizeImageSource("https://media.nexora.r2.dev/cover.webp")).toBe(true)
	})

	it("keeps unknown remote hosts on direct delivery", () => {
		expect(shouldOptimizeImageSource("https://picsum.photos/seed/one/1200/630")).toBe(false)
		expect(shouldOptimizeImageSource("https://example.com/image.webp")).toBe(false)
	})

	it("supports imported static image sources", () => {
		expect(shouldOptimizeImageSource({ src: "/_next/static/media/cover.webp" })).toBe(true)
	})
})
