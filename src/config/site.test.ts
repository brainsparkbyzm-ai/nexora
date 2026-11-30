import { afterEach, describe, expect, it, vi } from "vitest"

afterEach(() => {
	vi.unstubAllEnvs()
	vi.resetModules()
})

describe("siteConfig canonical origin", () => {
	it("normalizes Vercel preview hosts to the public www origin", async () => {
		vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://nexora-preview.vercel.app/preview?source=ci#test")
		vi.resetModules()

		const { siteConfig } = await import("./site")

		expect(siteConfig.url).toBe("https://www.nexorahub.space")
		expect(siteConfig.domain).toBe("www.nexorahub.space")
	})

	it("normalizes the apex host and non-HTTPS scheme", async () => {
		vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://nexorahub.space/articles")
		vi.resetModules()

		const { siteConfig } = await import("./site")

		expect(siteConfig.url).toBe("https://www.nexorahub.space")
	})

	it("does not retain credentials from a malformed deployment URL", async () => {
		vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://user:secret@preview.example/articles")
		vi.resetModules()

		const { siteConfig } = await import("./site")

		expect(siteConfig.url).toBe("https://www.nexorahub.space")
	})
})
