import { describe, expect, it } from "vitest"

import { sanitizeHtml } from "./sanitize"

describe("sanitizeHtml", () => {
	it("removes script elements while preserving safe editorial markup", () => {
		const html = sanitizeHtml("<script>alert(1)</script><p><strong>Safe copy</strong></p>")

		expect(html).not.toContain("<script")
		expect(html).toContain("<strong>Safe copy</strong>")
	})

	it("removes inline event handlers from media elements", () => {
		const html = sanitizeHtml('<img src="https://example.com/image.png" alt="Example" onerror="alert(1)">')

		expect(html).not.toContain("onerror")
		expect(html).toContain('alt="Example"')
	})

	it("rejects javascript URLs in links", () => {
		const html = sanitizeHtml('<a href="javascript:alert(1)">Open link</a>')

		expect(html).not.toContain("javascript:")
		expect(html).toContain("Open link")
	})
})
