import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

import { ArticleGrid } from "@/components/article/ArticleGrid"
import { SectionHeader } from "@/components/ui/SectionHeader"
import { Pagination } from "@/components/ui/Pagination"
import { listArticlesForIndex } from "@/services/articleService"
import { buildMetadata, breadcrumbSchema } from "@/lib/seo"
import { JsonLd } from "@/components/seo/JsonLd"

export const revalidate = 60

type Props = {
	searchParams: Promise<{
		page?: string
	}>
}

const articleArchiveDescription =
	"Explore practical NEXORA guides, research and analysis on AI assistants, automation, business AI, productivity and the future of work."

function getArchivePage(value?: string) {
	const requestedPage = Number(value ?? "1")
	return Number.isFinite(requestedPage) ? Math.max(1, Math.floor(requestedPage)) : 1
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
	const params = await searchParams
	const page = getArchivePage(params.page)

	return buildMetadata({
		title: page > 1
			? `All Articles — Page ${page} | AI Guides & Analysis`
			: "All Articles — AI Guides, Research & Analysis",
		description: articleArchiveDescription,
		path: page > 1 ? `/articles?page=${page}` : "/articles",
	})
}

export default async function ArticlesPage({ searchParams }: Props) {
	const params = await searchParams
	const page = getArchivePage(params.page)
	if (params.page !== undefined) {
		if (page === 1) redirect("/articles")
		if (params.page !== String(page)) redirect(`/articles?page=${page}`)
	}

	const pageSize = 24
	const result = await listArticlesForIndex(page, pageSize)
	const { items: articles, total } = result
	const totalPages = Math.max(1, Math.ceil(total / pageSize))
	if (page > totalPages) {
		redirect(totalPages === 1 ? "/articles" : `/articles?page=${totalPages}`)
	}

	return (
		<div className="relative min-h-screen overflow-hidden pb-24 pt-8 sm:pt-12">
			<div
				className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
				aria-hidden="true"
			>
				<div className="absolute left-[-14rem] top-[-10rem] h-[32rem] w-[32rem] rounded-full bg-nexora-blue/10 blur-[130px]" />
				<div className="absolute right-[-14rem] top-[18%] h-[30rem] w-[30rem] rounded-full bg-nexora-turquoise/10 blur-[130px]" />
				<div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_15%,rgba(7,16,20,0.58)_100%)]" />
			</div>

			<JsonLd data={breadcrumbSchema([
							{ name: "Home", path: "/" },
							{ name: "Articles", path: "/articles" },
						])} />

			<div className="mx-auto flex w-full max-w-content flex-col gap-12 px-4 sm:gap-16">
				<section className="nexora-card nexora-3d relative overflow-hidden rounded-card border border-white/5 px-5 py-12 text-center sm:px-10 sm:py-16">
					<div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-nexora-turquoise/50 to-transparent" />
					<div className="relative z-10">
						<span className="nexora-badge inline-flex rounded-pill border border-nexora-turquoise/20 bg-nexora-turquoise/5 px-4 py-1.5 text-metadata font-semibold uppercase tracking-[0.14em] text-nexora-cyan">
							NEXORA Library
						</span>
						<h1 className="nexora-glow-text mt-4 text-h1 text-nexora-text">
							All Articles
						</h1>
						<p className="mx-auto mt-4 max-w-2xl text-body leading-relaxed text-nexora-muted">
							Explore practical guides, research and analysis on AI assistants,
							automation, business AI and the future of work.
						</p>
						<nav className="mt-5 flex flex-wrap justify-center gap-5" aria-label="Explore NEXORA directories">
							<Link href="/tools" className="font-semibold text-nexora-turquoise underline underline-offset-4 transition-colors hover:text-nexora-text">
								Browse all AI tools
							</Link>
							<Link href="/news" className="font-semibold text-nexora-turquoise underline underline-offset-4 transition-colors hover:text-nexora-text">
								Latest AI news
							</Link>
							<Link href="/compare" className="font-semibold text-nexora-turquoise underline underline-offset-4 transition-colors hover:text-nexora-text">
								Compare AI tools
							</Link>
						</nav>
					</div>
				</section>

				{page === 1 ? (
					<section className="nexora-glass rounded-card border border-nexora-border px-5 py-7 sm:px-8" aria-labelledby="article-topics-heading">
						<h2 id="article-topics-heading" className="text-h2 font-semibold text-nexora-text">
							Explore NEXORA by topic
						</h2>
						<p className="mt-3 max-w-4xl leading-7 text-nexora-muted">
							Find focused coverage across AI assistants, coding, writing, image generation, automation, business software and the future of work. Each topic brings together practical guides and product context, so you can move from a question to the relevant research.
						</p>
						<nav className="mt-5 flex flex-wrap gap-3" aria-label="Article topics">
							{[
								{ label: "AI Assistants", href: "/ai-assistants" },
								{ label: "AI Coding", href: "/ai-coding" },
								{ label: "AI Writing", href: "/ai-writing" },
								{ label: "AI Image", href: "/ai-image" },
								{ label: "Automation", href: "/automation" },
								{ label: "Business AI", href: "/business-ai" },
								{ label: "Future of Work", href: "/future-of-work" },
							].map((topic) => (
								<Link key={topic.href} href={topic.href} className="rounded-full border border-nexora-border px-4 py-2 text-small text-nexora-muted transition-colors hover:border-nexora-turquoise/40 hover:text-nexora-turquoise">
									{topic.label}
								</Link>
							))}
						</nav>
						<div className="mt-5 flex flex-wrap gap-5 text-small">
							<Link href="/editorial-policy" className="font-semibold text-nexora-turquoise underline underline-offset-4">How NEXORA evaluates products</Link>
							<Link href="/tools" className="font-semibold text-nexora-turquoise underline underline-offset-4">Browse the AI tools directory</Link>
							<Link href="/compare" className="font-semibold text-nexora-turquoise underline underline-offset-4">Compare AI products</Link>
						</div>
					</section>
				) : null}

				<section className="nexora-section">
					<SectionHeader title="Latest Articles" />
					<div className="nexora-article-card">
						<ArticleGrid articles={articles} />
					</div>
					<div className="mt-10">
						<Pagination page={page} pageSize={pageSize} total={total} basePath="/articles" />
					</div>
				</section>
			</div>
		</div>
	)
}
