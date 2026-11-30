import { describe, expect, it } from "vitest"

import { buildMetadata } from "./seo"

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
