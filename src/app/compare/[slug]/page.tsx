import { notFound } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"

import { Breadcrumbs } from "@/components/article/Breadcrumbs"
import { ComparisonTable } from "@/components/tools/ComparisonTable"
import { AffiliateButton } from "@/components/tools/AffiliateButton"
import { getComparison } from "@/services/toolService"
import { buildMetadata, breadcrumbSchema, faqSchema, serializeJsonLd } from "@/lib/seo"

const asFeatureRows = (
	value: unknown,
): Array<{
	feature: string
	toolA: string
	toolB: string
}> =>
	Array.isArray(value)
		? value.flatMap((item) => {
				if (!item || typeof item !== "object") return []

				const row = item as Record<string, unknown>
				const legacyKeys = Object.keys(row).filter(
					(key) => key !== "feature" && typeof row[key] === "string",
				)
				const toolA =
					typeof row.toolA === "string" ? row.toolA : row[legacyKeys[0] ?? ""]
				const toolB =
					typeof row.toolB === "string" ? row.toolB : row[legacyKeys[1] ?? ""]

				if (
					typeof row.feature !== "string" ||
					typeof toolA !== "string" ||
					typeof toolB !== "string"
				) {
					return []
				}

				return [{ feature: row.feature, toolA, toolB }]
		  })
		: []

const asFaq = (
	value: unknown,
): Array<{
	question: string
	answer: string
}> =>
	Array.isArray(value)
		? value.filter(
				(
					item,
				): item is {
					question: string
					answer: string
				} => {
					if (!item || typeof item !== "object") return false

					const faq = item as Record<string, unknown>

					return (
						typeof faq.question === "string" &&
						typeof faq.answer === "string"
					)
				},
			)
		: []

export const revalidate = 60

type Props = {
	params: Promise<{
		slug: string
	}>
}

export async function generateMetadata({
	params,
}: Props): Promise<Metadata> {
	const { slug } = await params

	const comparison = await getComparison(slug)

	if (!comparison) {
		return {}
	}

	return buildMetadata({
		title:
			comparison.title ||
			`${comparison.toolA.name} vs ${comparison.toolB.name}`,
		description: comparison.summary,
		path: `/compare/${comparison.slug}`,
	})
}

export default async function ComparisonPage({ params }: Props) {
	const { slug } = await params

	const comparison = await getComparison(slug)

	if (!comparison) {
		notFound()
	}

	const featureTable = asFeatureRows(comparison.featureTable)
	const faq = asFaq(comparison.faq)

	return (
		<div className="mx-auto w-full max-w-article px-4 py-16">
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: serializeJsonLd(
						breadcrumbSchema([
							{
								name: "Home",
								path: "/",
							},
							{
								name: "Compare",
								path: "/compare",
							},
							{
								name: comparison.title || `${comparison.toolA.name} vs ${comparison.toolB.name}`,
								path: `/compare/${comparison.slug}`,
							},
						]),
					),
				}}
			/>

			{faq.length > 0 ? (
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: serializeJsonLd(faqSchema(faq)),
					}}
				/>
			) : null}

			<Breadcrumbs
				items={[
					{ name: "Home", href: "/" },
					{ name: "Comparisons", href: "/compare" },
					{ name: `${comparison.toolA.name} vs ${comparison.toolB.name}` },
				]}
			/>

			<span className="text-metadata font-semibold uppercase tracking-wide text-nexora-cyan">
				Comparison
			</span>

			<h1 className="mt-3 text-h1 text-nexora-text">
				{comparison.title || `${comparison.toolA.name} vs ${comparison.toolB.name}`}
			</h1>

			<p className="mt-4 text-body text-nexora-muted">
				{comparison.summary}
			</p>

			<section className="mt-6 rounded-card border border-nexora-border bg-nexora-surface/20 p-5" aria-labelledby="comparison-method-heading">
				<h2 id="comparison-method-heading" className="text-h4 text-nexora-text">
					How to interpret this comparison
				</h2>
				<p className="mt-3 text-small leading-7 text-nexora-muted">
					The table below is an editorial comparison of the product information recorded for
					these tools. It is not a controlled performance benchmark or a promise that one
					product will perform better for every user. A benchmark claim requires a published
					test protocol, comparable tasks, product and plan context, a test date, and results.
				</p>
				<p className="mt-3 text-small leading-7 text-nexora-muted">
					Product capabilities, usage limits, and prices change. Check the providers&apos; current
					documentation and plan pages before purchasing. Read the{" "}
					<Link href="/editorial-policy" className="text-nexora-turquoise underline underline-offset-4">
						NEXORA comparison methodology
					</Link>{" "}
					for how we distinguish source-led analysis from hands-on testing.
				</p>
				<p className="mt-3 text-small leading-7 text-nexora-muted">
					Provider plan references (checked December 12, 2026):{" "}
					<a href="https://chatgpt.com/pricing" target="_blank" rel="noopener noreferrer" className="text-nexora-turquoise underline underline-offset-4">
						ChatGPT pricing
					</a>{" "}and{" "}
					<a href="https://claude.com/pricing" target="_blank" rel="noopener noreferrer" className="text-nexora-turquoise underline underline-offset-4">
						Claude pricing
					</a>. Plan terms, regional prices and feature limits may change.
				</p>
			</section>

			{comparison.verdict ? (
				<div className="mt-6 rounded-card border border-nexora-blue/40 bg-nexora-blue/10 p-4 text-small text-nexora-text">
					<span className="font-semibold text-nexora-cyan">
						Verdict:
					</span>{" "}
					{comparison.verdict}
				</div>
			) : null}

			<section className="mt-10">
				<h2 className="mb-4 text-h4 text-nexora-text">
					Feature Comparison
				</h2>

				<ComparisonTable
					toolA={comparison.toolA}
					toolB={comparison.toolB}
					featureTable={featureTable}
				/>
			</section>

			<div className="mt-10 grid gap-6 sm:grid-cols-2">
				<div className="rounded-card border border-nexora-border p-6">
					<h3 className="mb-3 text-h4 text-nexora-text">
						{comparison.toolA.name}
					</h3>

					<AffiliateButton
						toolId={comparison.toolA.id}
						toolSlug={comparison.toolA.slug}
						targetUrl={
							comparison.toolA.affiliateUrl ||
							comparison.toolA.websiteUrl
						}
						source="comparison-page"
						label={`Try ${comparison.toolA.name}`}
					/>
				</div>

				<div className="rounded-card border border-nexora-border p-6">
					<h3 className="mb-3 text-h4 text-nexora-text">
						{comparison.toolB.name}
					</h3>

					<AffiliateButton
						toolId={comparison.toolB.id}
						toolSlug={comparison.toolB.slug}
						targetUrl={
							comparison.toolB.affiliateUrl ||
							comparison.toolB.websiteUrl
						}
						source="comparison-page"
						label={`Try ${comparison.toolB.name}`}
					/>
				</div>
			</div>

			{faq.length > 0 ? (
				<section className="mt-10">
					<h2 className="mb-4 text-h4 text-nexora-text">
						FAQ
					</h2>

					<div className="flex flex-col gap-4">
						{faq.map((item) => (
							<div
								key={item.question}
								className="rounded-md border border-nexora-border p-4"
							>
								<p className="font-semibold text-nexora-text">
									{item.question}
								</p>

								<p className="mt-1 text-small text-nexora-muted">
									{item.answer}
								</p>
							</div>
						))}
					</div>
				</section>
			) : null}
		</div>
	)
}