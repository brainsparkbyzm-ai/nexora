import Link from "next/link"
import type { Metadata } from "next"
import { buildMetadata } from "@/lib/seo"
import { siteConfig } from "@/config/site"

export const metadata: Metadata = buildMetadata({
	title: "About NEXORA",
	description:
		"Learn how NEXORA researches AI tools, automation, software and the future of work, including our sourcing, review and corrections standards.",
	path: "/about",
})

export default function AboutPage() {
	return (
		<div className="prose-nexora mx-auto w-full max-w-article px-4 py-16">
			<h1>About {siteConfig.name}</h1>

			<p>
				{siteConfig.name} is an independent technology publication focused on
				artificial intelligence, software, and the future of work. We publish
				practical explainers, workflow guides, product profiles, and comparisons
				to help readers understand what a tool does, where it may be useful, and
				what to check before relying on it.
			</p>

			<h2>What We Cover</h2>
			<p>
				Our coverage includes AI agents, workflow automation, AI assistants,
				writing and research tools, software for small businesses, developer
				products, productivity systems, and changes affecting how people work.
				We aim to focus on practical questions: which task a product can help
				with, what access or setup it requires, what its limitations are, and
				when a simpler alternative may be sufficient.
			</p>

			<h2>How We Research and Write</h2>
			<p>
				We use a source-led editorial process. For product and feature
				information, we prioritise official provider documentation, current
				plan and pricing pages, release notes, and other primary sources.
				Where a topic needs broader context, we use additional reliable
				references and explain the practical implications in our own words.
			</p>
			<p>
				Product details can change. Plan names, prices, usage limits, model
				availability, integrations, and regional access may differ by account
				or change after publication. Readers should check the linked provider
				source before making a purchasing or operational decision. We include
				update dates where relevant and revise information when we identify a
				material change.
			</p>

			<h2>Reviews and Comparisons</h2>
			<p>
				A product review or profile should make clear what its conclusions are
				based on. We distinguish hands-on testing from source-led research and
				do not describe a product as independently tested unless that testing
				was actually carried out. When a page relies on provider documentation
				and public information, it should be read as an editorial overview,
				not a controlled benchmark.
			</p>
			<p>
				Comparisons consider the needs a reader may have, such as the task,
				workflow fit, supported features, plan restrictions, published costs,
				privacy considerations, and maintenance effort. There is rarely one
				best tool for every person or team, so we aim to explain trade-offs
				rather than present a universal winner.
			</p>

			<h2>How We Cover AI and Technology News</h2>
			<p>
				When we cover a development, we distinguish the date it happened from the
				date a source published or updated its report. We prioritise original
				announcements, documentation, research, and other primary evidence, then
				seek independent reporting where it is available. Our reporting should
				explain what changed, who may be affected, what is confirmed, and what
				remains uncertain. We do not publish feed summaries as finished articles
				or create a story simply to meet a daily quota.
			</p>

			<h2>Editorial Independence and Affiliate Disclosure</h2>
			<p>
				Our editorial decisions are independent of advertisers, sponsors,
				and affiliate partners. Commercial relationships do not determine
				which products we cover or the conclusions we publish. Some pages
				may contain affiliate links. If you make a qualifying purchase or
				take another qualifying action through one of these links, NEXORA
				may receive a commission at no additional cost to you.
			</p>
			<p>
				Read our <Link href="/affiliate-disclosure">Affiliate Disclosure</Link>
				{" "}and <Link href="/editorial-policy">Editorial Policy</Link> for
				more information about our standards.
			</p>

			<h2>Corrections, Updates, and Feedback</h2>
			<p>
				Accuracy matters, especially when readers use our guides to compare
				software or make business decisions. If you find a factual error,
				outdated feature, broken source, or unclear statement, please send
				us the page URL and the relevant details through our
				{" "}<Link href="/contact">Contact page</Link>. We review correction
				requests and update published information when warranted.
			</p>
		</div>
	)
}
