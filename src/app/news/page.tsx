import type { Metadata } from "next"
import Link from "next/link"

import { JsonLd } from "@/components/seo/JsonLd"
import { buildMetadata, breadcrumbSchema } from "@/lib/seo"
import { siteConfig } from "@/config/site"

export const revalidate = 300

export const metadata: Metadata = buildMetadata({
	title: "Latest AI News — Research, Releases & Policy",
	description:
		"Source-led AI news from NEXORA: verified developments in AI research, models, products, safety and technology policy, with event dates and original context.",
	path: "/news",
})

const newsItems = [
	{
		slug: "anthropic-next-opus-pretraining-safeguards",
		title: "Anthropic Will Block Some LLM Pretraining Research in Its Next Opus Model",
		description:
		"Anthropic says its next Opus model will refuse selected requests about LLM pretraining data, tokenizers, architectures, optimizers and scaling. The policy is planned for a future release, not current models.",
		publishedAt: "2026-12-20",
		eventDate: "2026-12-18",
		category: "AI Research & Safety",
	},
]

export default function NewsIndexPage() {
	return (
		<div className="relative min-h-screen overflow-hidden pb-24 pt-8 sm:pt-12">
			<JsonLd
				data={breadcrumbSchema([
					{ name: "Home", path: "/" },
					{ name: "AI News", path: "/news" },
				])}
			/>
			<div className="mx-auto flex w-full max-w-content flex-col gap-10 px-4 sm:gap-14">
				<section className="nexora-card nexora-3d relative overflow-hidden rounded-card border border-white/5 px-5 py-12 text-center sm:px-10 sm:py-16">
					<div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-nexora-turquoise/50 to-transparent" />
					<div className="relative z-10">
						<p className="text-caption font-semibold uppercase tracking-[0.14em] text-nexora-cyan">
							NEXORA Newsroom
						</p>
						<h1 className="nexora-glow-text mt-4 text-h1 text-nexora-text">
							Latest AI News
						</h1>
						<p className="mx-auto mt-4 max-w-3xl text-body leading-relaxed text-nexora-muted">
							Verified developments in artificial intelligence, research, models,
							products and policy. We separate the date an event happened from
							when it was reported, link to primary evidence, and explain what
							is confirmed and what remains uncertain.
						</p>
						<p className="mt-4 text-small text-nexora-muted">
							We publish when a development is worth reporting—not just to fill a daily quota.
							{" "}
							<Link href="/editorial-policy" className="font-semibold text-nexora-turquoise underline underline-offset-4">
								Read our reporting standards
							</Link>
						</p>
					</div>
				</section>

				<section aria-labelledby="news-list-heading">
					<div className="mb-6 flex flex-wrap items-end justify-between gap-3">
						<div>
							<h2 id="news-list-heading" className="text-h2 font-semibold text-nexora-text">
								Recent reporting
							</h2>
							<p className="mt-2 text-small text-nexora-muted">
								News stories with source links and clear reporting dates.
							</p>
						</div>
					</div>
					<div className="grid gap-5">
						{newsItems.map((item) => (
							<article key={item.slug} className="nexora-glass rounded-card border border-nexora-border p-6 sm:p-8">
								<p className="text-caption font-semibold uppercase tracking-[0.12em] text-nexora-turquoise">
									{item.category}
								</p>
								<h3 className="mt-3 text-h3 font-semibold text-nexora-text">
									<Link href={`/news/${item.slug}`} className="underline-offset-4 hover:text-nexora-turquoise hover:underline">
										{item.title}
									</Link>
								</h3>
								<p className="mt-3 max-w-4xl leading-7 text-nexora-muted">
									{item.description}
								</p>
								<div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-caption text-nexora-muted">
									<time dateTime={item.publishedAt}>Reported {new Date(item.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</time>
									<span>Event date: {new Date(item.eventDate).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}</span>
								</div>
							</article>
						))}
					</div>
				</section>

				<nav className="flex flex-wrap gap-5 border-t border-white/10 pt-6 text-small" aria-label="More NEXORA sections">
					<Link href="/articles" className="font-semibold text-nexora-turquoise underline underline-offset-4">Explore AI guides</Link>
					<Link href="/tools" className="font-semibold text-nexora-turquoise underline underline-offset-4">Browse AI tools</Link>
					<Link href="/about" className="font-semibold text-nexora-turquoise underline underline-offset-4">About NEXORA</Link>
				</nav>
			</div>
		</div>
	)
}
