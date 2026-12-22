import { describe, expect, it } from "vitest"

import { sanitizeHtml } from "./sanitize"

describe("sanitizeHtml", () => {
	it("removes script elements while preserving safe editorial markup", () => {
		const html = sanitizeHtml("<script>alert(1)</script><p><strong>Safe copy</strong></p>")

		expect(html).not.toContain("<script")
		expect(html).not.toContain("alert(1)")
		expect(html).toContain("<strong>Safe copy</strong>")
	})

	it("removes inline event handlers from media elements", () => {
		const html = sanitizeHtml('<img src="https://example.com/image.png" alt="Example" onerror="alert(1)">')

		expect(html).not.toContain("onerror")
		expect(html).toContain('alt="Example"')
	})

	it("removes third-party iframe embeds from editorial content", () => {
		const html = sanitizeHtml('<iframe src="https://attacker.example/embed" allow="camera; microphone"></iframe><p>Safe text</p>')

		expect(html).not.toContain("<iframe")
		expect(html).not.toContain("attacker.example")
		expect(html).toContain("<p>Safe text</p>")
	})

	it("rejects javascript URLs in links", () => {
		const html = sanitizeHtml('<a href="javascript:alert(1)">Open link</a>')

		expect(html).not.toContain("javascript:")
		expect(html).toContain("Open link")
	})

	it("rejects data and protocol-relative media URLs", () => {
		const html = sanitizeHtml('<img src="data:text/html,<script>alert(1)</script>"><img src="//attacker.example/image.png">')

		expect(html).not.toContain("data:")
		expect(html).not.toContain("//attacker.example")
	})

	it("generates safe heading IDs and keeps in-page links working", () => {
		const html = sanitizeHtml(
			'<h2 id="legacy-intro" onclick="alert(1)">Setup &amp; configuration</h2><p><a href="#legacy-intro">Jump to setup</a></p>',
		)

		expect(html).toContain('id="setup-and-configuration"')
		expect(html).toContain('href="#setup-and-configuration"')
		expect(html).not.toContain("legacy-intro")
		expect(html).not.toContain("onclick")
	})

	it("creates unique IDs when headings have the same text", () => {
		const html = sanitizeHtml("<h2>Getting started</h2><h2>Getting started</h2><h3>Getting started</h3>")

		expect(html.match(/id="getting-started"/g)).toHaveLength(1)
		expect(html.match(/id="getting-started-2"/g)).toHaveLength(1)
		expect(html.match(/id="getting-started-3"/g)).toHaveLength(1)
	})

	it("uses a safe fallback ID for headings without readable text", () => {
		const html = sanitizeHtml("<h2><br></h2>")

		expect(html).toContain('id="section-1"')
	})
})
