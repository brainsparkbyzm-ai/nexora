/** @type {import('next').NextConfig} */

// Fail the production build rather than deploy with a missing or weak signing key.
// The secret is measured only; its value is never printed or included in errors.
if (process.env.VERCEL === "1" && process.env.VERCEL_ENV === "production") {
	const authSecret = process.env.AUTH_SECRET
	const authSecretBytes = authSecret ? Buffer.byteLength(authSecret, "utf8") : 0

	if (authSecretBytes < 32) {
		throw new Error(
			"Production deployment blocked: configure AUTH_SECRET as a unique random value containing at least 32 bytes in Vercel Production Environment Variables. The secret value is never logged.",
		)
	}
}

// Vercel preview deployments must never compete with the public production origin.
const previewNoindexHeaders =
	process.env.VERCEL_ENV === "preview"
		? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
		: []

const nextConfig = {
	reactStrictMode: true,

	serverExternalPackages: [
		"@prisma/client",
	],

	outputFileTracingIncludes: {
		"*": ["node_modules/.prisma/client/**/*"],
	},

	images: {
		formats: ["image/avif", "image/webp"],
		remotePatterns: [
			{
				protocol: "https",
				hostname: "**.s3.**.amazonaws.com",
			},
			{
				protocol: "https",
				hostname: "**.r2.dev",
			},
			{
				protocol: "https",
				hostname: "cdn.nexora.ai",
			},
			{
				protocol: "https",
				hostname: "images.unsplash.com",
			},
		],
	},

	experimental: {
		optimizePackageImports: [
			"lucide-react",
			"framer-motion",
		],
	},

	async headers() {
		return [
			{
				source: "/:path*",
				headers: [
					{
						// Enforce safe baseline directives while the fuller script policy is report-only.
						key: "Content-Security-Policy",
						value: "object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
					},
					{
						key: "Reporting-Endpoints",
						value: 'csp-endpoint="https://www.nexorahub.space/api/security/csp-report"',
					},
					{
						// Report-Only first to identify external dependencies before enforcement.
						key: "Content-Security-Policy-Report-Only",
						value: "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' https://www.googletagmanager.com https://pagead2.googlesyndication.com; style-src 'self' 'unsafe-inline' https:; img-src 'self' data: blob: https:; font-src 'self' data: https:; connect-src 'self' https: wss:; frame-src https://www.googletagmanager.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com; report-uri https://www.nexorahub.space/api/security/csp-report; report-to csp-endpoint; upgrade-insecure-requests",
					},
					{
						key: "X-Content-Type-Options",
						value: "nosniff",
					},
					{
						key: "Strict-Transport-Security",
						value: "max-age=31536000",
					},
					{
						key: "X-Permitted-Cross-Domain-Policies",
						value: "none",
					},
					{
						key: "X-Frame-Options",
						value: "DENY",
					},
					{
						key: "Referrer-Policy",
						value: "strict-origin-when-cross-origin",
					},
					{
						key: "Permissions-Policy",
						value: "camera=(), microphone=(), geolocation=()",
					},
					...previewNoindexHeaders,
				],
			},
			{
				source: "/admin/:path*",
				headers: [
					{
						key: "X-Robots-Tag",
						value: "noindex, nofollow",
					},
				],
			},
			{
				source: "/api/:path*",
				headers: [
					{
						key: "X-Robots-Tag",
						value: "noindex, nofollow",
					},
				],
			},
		]
	},

	async redirects() {
		return [
			// The legacy Vercel hostname was selected by Google as a duplicate canonical.
			// Redirect it permanently to the public www domain so it cannot compete.
			{
				source: "/:path*",
				has: [{ type: "host", value: "nexora-teal-psi.vercel.app" }],
				destination: "https://www.nexorahub.space/:path*",
				permanent: true,
			},
			{
				source: "/:path*",
				has: [{ type: "host", value: "nexorahub.space" }],
				destination: "https://www.nexorahub.space/:path*",
				permanent: true,
			},
			{ source: "/articles/chatgpt-review-2026-is-chatgpt-still-worth-paying-for", destination: "/articles/chatgpt-review-2026", permanent: true },
			{ source: "/articles/zapier-vs-make-vs-n8n-which-automation-platform-is-best", destination: "/articles/zapier-vs-make-vs-n8n", permanent: true },
			{ source: "/articles/claude-review-2026-is-it-better-than-chatgpt", destination: "/articles/claude-review-2026-better-than-chatgpt", permanent: true },
			{ source: "/articles/measure-ai-productivity-roi", destination: "/articles/ai-roi-how-to-measure-whether-your-ai-investment-is-paying-off", permanent: true },
			{ source: "/articles/ai-agents-explained-what-they-are-how-they-work-and-what-they-can-do", destination: "/articles/ai-agents-explained-2026", permanent: true },
			{ source: "/articles/how-to-write-better-ai-prompts-the-complete-beginner-s-guide", destination: "/articles/how-to-write-better-ai-prompts", permanent: true },
			{ source: "/articles/midjourney-review-2026-is-it-still-the-best-ai-image-generator", destination: "/articles/midjourney-review-2026", permanent: true },
			{ source: "/articles/how-to-start-an-ai-side-hustle-in-2026-a-practical-roadmap", destination: "/articles/ai-side-hustle-guide-2026", permanent: true },
			{ source: "/articles/how-to-build-an-ai-workflow-from-scratch", destination: "/articles/build-ai-workflow-from-scratch", permanent: true },
			{ source: "/articles/how-to-use-ai-like-a-pro-15-practical-tips-that-actually-work", destination: "/articles/how-to-use-ai-like-a-pro", permanent: true },
			{ source: "/articles/best-free-ai-tools-you-can-use-right-now", destination: "/articles/best-free-ai-tools-2026", permanent: true },
			{ source: "/articles/how-to-automate-content-creation-with-ai-without-losing-quality", destination: "/articles/automate-content-creation-with-ai", permanent: true },
			// Consolidate thin or overlapping pages into the most relevant canonical guide/profile.
			{ source: "/articles/25-ai-automation-ideas-that-can-save-hours-every-week", destination: "/articles/ai-automation-in-2026-the-complete-guide-for-beginners", permanent: true },
			{ source: "/articles/ai-in-customer-support-what-companies-should-automate-first", destination: "/articles/best-ai-agents-for-customer-support", permanent: true },
			{ source: "/articles/ai-workflow-automation-a-practical-framework-that-actually-works", destination: "/articles/build-ai-workflow-from-scratch", permanent: true },
			{ source: "/articles/ai-productivity-in-2026-how-to-get-more-done-with-less-work", destination: "/articles/ai-tools-for-productivity-2026", permanent: true },
			{ source: "/articles/ai-productivity-mistakes-that-are-actually-making-you-slower", destination: "/articles/ai-tools-for-productivity-2026", permanent: true },
			{ source: "/articles/best-ai-agents-in-2026-10-systems-worth-trying-right-now", destination: "/ai-assistants", permanent: true },
			{ source: "/articles/best-ai-note-taking-apps-in-2026", destination: "/articles/ai-meeting-notes-accuracy-checklist", permanent: true },
			{ source: "/articles/best-ai-tools-in-2026-50-tools-worth-knowing", destination: "/tools", permanent: true },
			{ source: "/articles/chatgpt-vs-claude-vs-gemini-which-ai-is-best-in-2026", destination: "/articles/chatgpt-vs-claude-2026", permanent: true },
			{ source: "/articles/how-to-build-an-ai-powered-personal-productivity-system", destination: "/articles/ai-tools-for-productivity-2026", permanent: true },
			{ source: "/articles/how-to-build-an-ai-strategy-for-your-business-in-2026", destination: "/articles/enterprise-ai-adoption-guide-2026", permanent: true },
			{ source: "/articles/how-to-choose-the-right-ai-tool-without-wasting-money", destination: "/articles/evaluate-ai-tools-before-paying", permanent: true },
			{ source: "/articles/notion-ai-review-2026-is-it-worth-adding-to-your-workspace", destination: "/tools/notion-ai", permanent: true },
			{ source: "/articles/the-business-ai-playbook-from-first-experiment-to-production", destination: "/articles/enterprise-ai-adoption-guide-2026", permanent: true },
			{ source: "/articles/zapier-review-2026-is-it-still-the-best-automation-tool", destination: "/tools/zapier", permanent: true },
			{ source: "/articles/n8n-first-workflow-beginners", destination: "/articles/build-ai-workflow-from-scratch", permanent: true },
			{ source: "/articles/small-business-ai-customer-support-workflow", destination: "/articles/best-ai-agents-for-customer-support", permanent: true },
			{ source: "/articles/ai-image-commercial-use-rights-checklist", destination: "/articles/ai-image-generation-beginners-guide", permanent: true },
			{ source: "/articles/cursor-review-2026", destination: "/articles/best-ai-coding-tools-2026", permanent: true },
			{ source: "/articles/ai-agents-explained-2026", destination: "/articles/ai-agents-vs-chatbots-what-is-the-difference", permanent: true },
			{ source: "/articles/midjourney-review-2026", destination: "/tools/midjourney", permanent: true },
			{ source: "/articles/github-copilot-vs-cursor", destination: "/articles/best-ai-coding-tools-2026", permanent: true },
			{ source: "/articles/ai-image-generators-for-marketing", destination: "/articles/ai-image-generation-beginners-guide", permanent: true },
			{ source: "/articles/how-to-write-better-ai-prompts-for-coding", destination: "/articles/how-to-write-better-ai-prompts", permanent: true },
			{ source: "/articles/remote-work-ai-tools-2026", destination: "/articles/ai-productivity-tools-for-remote-teams", permanent: true },
			{ source: "/articles/grammarly-review-2026", destination: "/tools/grammarly", permanent: true },
			{ source: "/articles/n8n-review-2026", destination: "/tools/n8n", permanent: true },
			// Legacy byline URLs now resolve to the single verified editorial-team profile.
			{ source: "/authors/elena-cho", destination: "/authors/nexora-editorial-team", permanent: true },
			{ source: "/authors/marcus-webb", destination: "/authors/nexora-editorial-team", permanent: true },
			// The premium alias is the same Zapier tool profile and should not be a separate URL.
			{ source: "/tools/zapier-premium", destination: "/tools/zapier", permanent: true },
			{ source: "/post", destination: "/articles", permanent: true },
			{ source: "/ai-agents", destination: "/ai-assistants", permanent: true },
			{ source: "/ai-tools", destination: "/tools", permanent: true },
			{ source: "/productivity", destination: "/future-of-work", permanent: true },
			{ source: "/reviews", destination: "/tools", permanent: true },
			{ source: "/guides", destination: "/ai-writing", permanent: true },
		]
	},
}

export default nextConfig
