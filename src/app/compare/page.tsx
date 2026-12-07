import type { Metadata } from "next"
import Link from "next/link"

import { listAllComparisons } from "@/services/toolService"
import { buildMetadata, breadcrumbSchema, serializeJsonLd } from "@/lib/seo"

export const revalidate = 600

export const metadata: Metadata = buildMetadata({
	title: "AI Tool Comparisons",
	description: "Compare AI tools side by side. Review features, pricing context, strengths and trade-offs before choosing software.",
	path: "/compare",
})

export default async function ComparisonsDirectoryPage() {
	const comparisons = await listAllComparisons()

	return (
		<section className="mx-auto w-full max-w-content px-4 py-12 sm:py-16">
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: serializeJsonLd(
						breadcrumbSchema([
							{ name: "Home", path: "/" },
							{ name: "Comparisons", path: "/compare" },
						]),
					),
				}}
			/>
			<header className="mx-auto mb-10 max-w-3xl text-center">
				<p className="text-metadata font-semibold uppercase tracking-wide text-nexora-cyan">NEXORA Research</p>
				<h1 className="mt-3 text-h1 text-nexora-text">AI Tool Comparisons</h1>
				<p className="mt-4 text-body leading-relaxed text-nexora-muted">
					Compare popular AI platforms side by side, understand their practical differences, and choose the tools that fit your workflow.
				</p>
				<Link href="/tools" className="mt-5 inline-flex font-semibold text-nexora-cyan underline underline-offset-4 transition-colors hover:text-nexora-text">
					Browse all AI tools
				</Link>
			</header>

			{comparisons.length > 0 ? (
				<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
					{comparisons.map((comparison) => (
						<article key={comparison.slug} className="nexora-card flex h-full flex-col rounded-card border border-white/10 p-6">
							<p className="text-caption font-semibold uppercase tracking-wide text-nexora-cyan">Side-by-side comparison</p>
							<h2 className="mt-3 text-h3 text-nexora-text">
								{comparison.title || `${comparison.toolA.name} vs ${comparison.toolB.name}`}
							</h2>
							<p className="mt-3 flex-1 text-small leading-relaxed text-nexora-muted">{comparison.summary}</p>
							<div className="mt-5 flex flex-wrap gap-2 text-caption text-nexora-muted">
								<span className="rounded-pill border border-white/10 px-3 py-1">{comparison.toolA.name}</span>
								<span className="rounded-pill border border-white/10 px-3 py-1">{comparison.toolB.name}</span>
							</div>
							<Link href={`/compare/${comparison.slug}`} className="mt-6 inline-flex font-semibold text-nexora-cyan transition-colors hover:text-nexora-text">
								View comparison <span aria-hidden="true" className="ml-2">→</span>
							</Link>
						</article>
					))}
				</div>
			) : (
				<div className="rounded-card border border-white/10 px-6 py-14 text-center">
					<h2 className="text-h2 text-nexora-text">Comparisons are being prepared</h2>
					<p className="mx-auto mt-3 max-w-xl text-body text-nexora-muted">
						New side-by-side AI tool comparisons will appear here as our editorial team publishes them.
					</p>
					<Link href="/tools" className="mt-6 inline-flex font-semibold text-nexora-cyan hover:text-nexora-text">Browse all AI tools</Link>
				</div>
			)}

			<section className="mt-14 rounded-card border border-nexora-border bg-nexora-surface/40 px-6 py-8 sm:px-8" aria-labelledby="comparison-method-heading">
				<h2 id="comparison-method-heading" className="text-h2 font-semibold text-nexora-text">How to compare AI software fairly</h2>
				<p className="mt-4 max-w-4xl leading-8 text-nexora-muted">
					The right choice depends on the job, not an overall winner badge. Compare products against the same use case and check whether each one supports the integrations, data handling and level of control your workflow needs.
				</p>
				<div className="mt-5 grid gap-5 sm:grid-cols-2">
					<div>
						<h3 className="text-h3 font-semibold text-nexora-text">Compare the practical trade-offs</h3>
						<ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-nexora-muted">
							<li>Core capabilities and the tasks each product does not handle well.</li>
							<li>Setup effort, integrations, permissions and ongoing maintenance.</li>
							<li>Pricing model, usage limits and total cost at your expected workload.</li>
							<li>Export, support, reliability and how failures can be recovered.</li>
						</ul>
					</div>
					<div>
						<h3 className="text-h3 font-semibold text-nexora-text">Verify before you decide</h3>
						<p className="mt-3 leading-7 text-nexora-muted">
							Product features and prices change. Treat vendor-published details as time-sensitive, confirm them on the provider's own site and test a representative task before moving sensitive data or important work into a new service.
						</p>
						<p className="mt-3 leading-7 text-nexora-muted">
							Need a wider shortlist? Browse the <Link href="/tools" className="font-semibold text-nexora-cyan underline underline-offset-4">AI tools directory</Link> or use the <Link href="/articles/evaluate-ai-tools-before-paying" className="font-semibold text-nexora-cyan underline underline-offset-4">tool evaluation checklist</Link>.
						</p>
					</div>
				</div>
			</section>
		</section>
	)
}
