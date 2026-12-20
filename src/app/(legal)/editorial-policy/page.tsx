import Link from "next/link"
import type { Metadata } from "next"
import { buildMetadata } from "@/lib/seo"

export const metadata: Metadata = buildMetadata({
	title: "Editorial Policy",
	description:
		"How NEXORA researches, evaluates, sources, updates, and corrects its AI and technology coverage.",
	path: "/editorial-policy",
})

export default function EditorialPolicyPage() {
	return (
		<div className="prose-nexora mx-auto w-full max-w-article px-4 py-16">
			<h1>Editorial Policy</h1>
			<p><strong>Last updated: December 20, 2026</strong></p>
			<p>
				NEXORA publishes explainers, software profiles, comparisons, and practical guides
				about AI and technology. Our goal is to help readers make informed decisions by
				separating verifiable product information from analysis, opinion, and claims that
				have not been independently tested.
			</p>

			<h2>Research and sources</h2>
			<p>
				For product facts, we prioritize the provider&apos;s official documentation, current
				pricing and plan pages, release notes, security or privacy documentation, and
				other primary sources. We use independent reporting and specialist sources for
				context, and we distinguish a provider&apos;s own claims from findings we have verified.
			</p>
			<p>
				Material claims should be traceable to a source or a clearly described test.
				Where an important detail cannot be confirmed, we qualify the statement, omit it,
				or tell readers to verify it with the provider. Search snippets and marketing
				copy alone are not treated as proof of product performance.
			</p>

			<h2>Reviews and testing labels</h2>
			<p>
				NEXORA distinguishes hands-on testing from source-led product research. We describe
				a product as hands-on tested only when a reviewer has actually used the stated
				product or plan for the tasks described. A hands-on review should explain the
				test date, product or plan context, tasks attempted, evaluation criteria, material
				limitations, and what was not tested.
			</p>
			<p>
				A source-led overview relies on public documentation, vendor materials, and
				editorial analysis. It is not a benchmark, lab test, or claim of independent
				product use. Where this evidence is the basis of a page, we label it accordingly
				and do not present an unsupported performance score as a test result.
			</p>
			<p>
				A review date records when the editorial information was last checked; it does
				not by itself prove continuous monitoring or hands-on testing. Missing or old
				review dates should be treated as a reason to verify features, availability, and
				pricing with the provider before making a purchase decision.
			</p>

			<h2>Comparisons and ratings</h2>
			<p>
				Comparisons should use criteria that matter to the stated audience and use case,
				such as task fit, workflow, integrations, administration, privacy controls,
				accessibility, limits, deployment options, and total cost. We explain trade-offs
				instead of declaring a universal winner where the evidence does not support one.
			</p>
			<p>
				A comparison table is an editorial summary of documented capabilities unless
				the page publishes a repeatable test protocol and results. We do not describe
				feature summaries as performance benchmarks. Ratings, when used, must have
				published criteria and must not be bought or influenced by affiliate payments.
			</p>

			<h2>Tool directory and freshness</h2>
			<p>
				Tool profiles are informational listings, not endorsements or guarantees.
				Pricing, model names, features, limits, and availability can change quickly.
				We show recorded review dates where available and flag old or missing review
				dates so readers know when a listing needs another check. Always confirm current
				terms on the provider&apos;s own website before subscribing.
			</p>

			<h2>Authors and expertise</h2>
			<p>
				Author pages identify the byline and the coverage areas associated with it.
				We publish degrees, professional credentials, employment history, or other
				biographical claims only when they have been supplied and verified. An editorial
				role or topic assignment is not a claim of an external qualification.
			</p>

			<h2>Editorial independence and affiliate links</h2>
			<p>
				Editorial decisions are separate from advertising and commercial relationships.
				Affiliate links may earn NEXORA a commission at no extra cost to the reader.
				Compensation does not purchase coverage, a positive review, a rating, or a
				position in a comparison. We disclose affiliate relationships near relevant
				content and on our <Link href="/affiliate-disclosure">Affiliate Disclosure</Link> page.
			</p>

			<h2>News coverage and dates</h2>
			<p>
				For news, we record the date the event happened separately from each
				source's publication or update date. A recently updated page is not
				automatically treated as a new event. We prioritise primary evidence
				and use independent reporting for corroboration where available.
			</p>
			<p>
				News coverage should explain what is confirmed, who is affected, why
				the development matters, and what remains unknown. Company statements
				are attributed as company statements. We do not republish RSS summaries,
				stitch together scraped articles, or publish thin stories to maintain
				a daily schedule. A day without a sufficiently useful development may
				correctly have no new news article.
			</p>

			<h2>AI-assisted content</h2>
			<p>
				AI tools may assist research, drafting, editing, or production. NEXORA remains
				responsible for the published page. Editors must check factual claims, links,
				quotations, product details, and any calculations before publication. AI output
				is not treated as a source or independent verification.
			</p>

			<h2>Corrections and updates</h2>
			<p>
				We correct material errors when they are identified and update pages when
				important product or policy details change. A correction request should include
				the page URL, the statement in question, and supporting evidence where possible.
				We may amend or remove content that cannot be substantiated.
			</p>
			<p>
				Send editorial feedback or correction requests through our <Link href="/contact">Contact page</Link>.
				For information about data practices, see our <Link href="/privacy">Privacy Policy</Link>.
			</p>
		</div>
	)
}
