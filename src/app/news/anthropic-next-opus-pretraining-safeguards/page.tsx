import type { Metadata } from "next"
import Link from "next/link"

import { siteConfig } from "@/config/site"
import { buildMetadata, serializeJsonLd } from "@/lib/seo"

const path = "/news/anthropic-next-opus-pretraining-safeguards"
const title = "Anthropic Will Block Some LLM Pretraining Research in Its Next Opus Model"
const description =
	"Anthropic says its next Opus model will refuse requests about LLM pretraining data, tokenizers, architectures, optimizers and scaling. Here is what the policy changes—and what it does not."

export const metadata: Metadata = buildMetadata({
	title,
	description,
	path,
	type: "article",
})

const publishedAt = "2026-12-20"
const modifiedAt = "2026-12-20"

const structuredData = {
	"@context": "https://schema.org",
	"@type": "NewsArticle",
	headline: title,
	description,
	datePublished: publishedAt,
	dateModified: modifiedAt,
	inLanguage: "en",
	articleSection: "AI Research and Safety",
	image: siteConfig.seoDefaults.defaultOgImage ? [siteConfig.seoDefaults.defaultOgImage] : undefined,
	author: {
		"@type": "Organization",
		name: "NEXORA Editorial Desk",
		url: new URL("/about", siteConfig.url).toString(),
	},
	publisher: {
		"@type": "Organization",
		name: siteConfig.name,
		url: siteConfig.url,
		logo: {
			"@type": "ImageObject",
			url: new URL(siteConfig.logo.mark, siteConfig.url).toString(),
		},
	},
	mainEntityOfPage: new URL(path, siteConfig.url).toString(),
}

export default function AnthropicPretrainingSafeguardsNews() {
	return (
		<article className="prose-nexora mx-auto w-full max-w-article px-4 py-12 sm:py-16">
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
			/>

			<nav aria-label="Breadcrumb" className="mb-7 text-caption text-nexora-muted">
				<Link href="/" className="hover:text-nexora-turquoise">Home</Link>
				<span aria-hidden="true"> / </span>
				<Link href="/news" className="hover:text-nexora-turquoise">AI News</Link>
			</nav>

			<p className="mb-3 text-caption font-semibold uppercase tracking-[0.12em] text-nexora-turquoise">
				AI Research &amp; Safety
			</p>
			<h1>{title}</h1>
			<p className="text-lead">
				The policy targets work that could help researchers train large language models more efficiently. It is planned for a future Claude release, not the current Opus model.
			</p>

			<div className="my-7 flex flex-wrap gap-x-5 gap-y-2 border-y border-white/10 py-4 text-caption text-nexora-muted">
				<span>By NEXORA Editorial Desk</span>
				<time dateTime={publishedAt}>Published December 20, 2026</time>
				<span>Event announced December 18; Reuters report dated December 19</span>
				<span>5-minute read</span>
			</div>

			<p>
				Anthropic says its next Opus model will block requests for help with several parts of large language model (LLM) pretraining. The company announced the change on December 18, 2026, saying the restrictions are intended to reduce the chance that broadly released models accelerate research techniques that make advanced models easier or faster to train. Reuters reported on the announcement on December 19.
			</p>
			<p>
				The timing matters: Anthropic has not announced a release date for the Opus model that will introduce these blocks. The company describes a future safeguard, not a restriction that readers should assume is already active on today's Claude models.
			</p>

			<h2>What the next Opus model is expected to block</h2>
			<p>
				Anthropic says the restrictions will cover work on LLM pretraining data, tokenizers, model architectures, optimizers and scaling, across model sizes. Pretraining is the initial stage in which a model learns patterns from a large training corpus. Choices about data, model design and optimisation can affect the compute and time needed to reach a given level of capability.
			</p>
			<p>
				The company says the blocks will apply to users of the released model by default and will be visible. In Claude's own apps, a blocked request is expected to fall back automatically to an earlier Claude model. API developers will be able to opt into that fallback. Anthropic has not named the fallback model or published a precise launch date for the next Opus release.
			</p>

			<h2>What is outside the initial restriction</h2>
			<p>
				Anthropic is not describing a ban on all AI or machine-learning research. It says most reinforcement-learning and kernel work will not be blocked in the next Opus model, although it may consider broader restrictions in future releases. Work on machine-learning systems that are not LLMs—such as financial models, recommendation systems and fraud-prevention tools—is not the intended target.
			</p>
			<p>
				That distinction may matter to developers who use Claude for ordinary software engineering, analytics or machine-learning applications. However, Anthropic also warns that the safeguards will not be perfect and could interrupt legitimate or unrelated work, particularly when a request overlaps with LLM training.
			</p>

			<h2>Why Anthropic is focusing on pretraining research</h2>
			<p>
				The announcement focuses on what Anthropic calls “compute multipliers”: research ideas that reduce the computing resources needed to train a model or reach a particular capability. A useful training improvement can spread through a paper, public code, a shared experiment or a researcher changing organisations. Unlike a physical chip shipment, an algorithmic idea cannot simply be recalled once it becomes public.
			</p>
			<p>
				Anthropic argues that a highly capable public model could help many different users discover and reproduce such improvements. Restricting assistance in selected research areas is its attempt to slow that pathway while retaining most everyday coding and non-LLM machine-learning use.
			</p>

			<h2>The trade-off: risk reduction versus legitimate research</h2>
			<p>
				A visible block and fallback are easier for a user to understand than a silent reduction in answer quality, but they do not remove the practical cost of a false positive. A researcher working on a neighbouring topic may have to reframe a legitimate request, switch models or verify whether the fallback can still do the task. That can add friction even when the work is not intended to accelerate frontier LLM development.
			</p>
			<p>
				There is also an important boundary in Anthropic's own description: the restrictions apply to publicly released models, while its internal research models do not have the same limits. Anthropic says it can secure, test and control access to those internal systems in ways it cannot once capabilities are broadly released. That is the company's rationale; the announcement does not provide an independent evaluation proving how effective the restrictions will be.
			</p>
			<p>
				Reuters' December 19 report also placed the decision alongside Anthropic's wider efforts to pace advanced AI development, including a previously announced delay to a major pretraining run and a test of a waiting period before using new frontier models for capability research. Those are related measures, but they are separate from the specific request blocks planned for the next Opus model.
			</p>

			<h2>What developers should do now</h2>
			<ul>
				<li><strong>Do not assume the block is already active.</strong> Anthropic has tied it to its next Opus model and has not provided a release date.</li>
				<li><strong>Identify affected workflows.</strong> Teams doing LLM data-mixture design, tokenizer work, architecture research, optimiser experiments or scaling analysis should plan for possible refusals.</li>
				<li><strong>Review API fallback behaviour.</strong> Anthropic says API developers can opt into fallback; teams should test how their application handles a blocked request and a response from an earlier model.</li>
				<li><strong>Keep a human review path.</strong> A fallback model may behave differently. Check important outputs rather than silently treating a fallback as equivalent.</li>
				<li><strong>Separate LLM pretraining from other ML work.</strong> The company says non-LLM machine-learning tasks are not the intended target, but warns that borderline requests may still be affected.</li>
			</ul>

			<h2>What remains unknown</h2>
			<p>
				Several practical details are still open: the next Opus release date, the identity and capabilities of the fallback model, how often legitimate work will be caught, and how Anthropic will measure whether these restrictions slow the spread of high-impact training techniques. Other model developers have not, in the sources reviewed for this report, announced an identical policy.
			</p>
			<p>
				For now, the announcement is best understood as a targeted access policy for a future model—not a general prohibition on AI research and not proof that model self-improvement has become autonomous. Its effects will be clearer only after the restrictions ship and developers can evaluate real-world false positives, fallback quality and research impact.
			</p>

			<h2>Sources and reporting notes</h2>
			<ul>
				<li>
					<a href="https://www.anthropic.com/news/expanding-safeguards-ai-research" target="_blank" rel="noopener noreferrer">
						Anthropic: “Expanding our safeguards on AI research” (December 18, 2026)
					</a>
				</li>
				<li>
					<a href="https://www.reuters.com/business/anthropic-expands-claude-safeguards-block-pretraining-research-2026-12-19/" target="_blank" rel="noopener noreferrer">
						Reuters: coverage of Anthropic's pretraining safeguards (December 19, 2026)
					</a>
				</li>
			</ul>
			<p className="text-caption text-nexora-muted">
				NEXORA reviewed Anthropic's primary announcement and Reuters' report. The future model restriction has not been independently tested by NEXORA; statements about its planned behaviour are attributed to Anthropic.
			</p>
			<p>
				For how NEXORA handles reporting, sources and corrections, read our{" "}
				<Link href="/editorial-policy">Editorial Policy</Link>.
			</p>
		</article>
	)
}
