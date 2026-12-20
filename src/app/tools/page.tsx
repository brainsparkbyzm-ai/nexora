import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"

import { SectionHeader } from "@/components/ui/SectionHeader"
import { ToolCard } from "@/components/tools/ToolCard"
import { Pagination } from "@/components/ui/Pagination"

import { getToolCategory, listToolCategories, listToolsDirectory } from "@/services/toolService"
import { buildMetadata } from "@/lib/seo"

import type { ToolCardData } from "@/types/content"

export const revalidate = 60

const toolsDirectoryDescription =
	"Explore AI agents, automation platforms and productivity tools. Compare key features, listed pricing, strengths and limitations before visiting providers."

type Props = {
	searchParams: Promise<{
		category?: string
		page?: string
		q?: string
	}>
}


function getToolsPage(value?: string) {
	const requestedPage = Number(value ?? "1")
	return Number.isFinite(requestedPage) ? Math.max(1, Math.floor(requestedPage)) : 1
}

function getToolsSearchTerm(value?: string) {
	return value?.trim().slice(0, 80) ?? ""
}

function buildToolsPath({
	category,
	search,
	page,
}: {
	category?: string
	search?: string
	page?: number
}) {
	const query = new URLSearchParams()
	if (category) query.set("category", category)
	if (search) query.set("q", search)
	if (page && page > 1) query.set("page", String(page))
	const suffix = query.toString()
	return suffix ? `/tools?${suffix}` : "/tools"
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
	const params = await searchParams
	const page = getToolsPage(params.page)
	const category = params.category?.trim()
	const search = getToolsSearchTerm(params.q)
	// Filtered and searched views help visitors but duplicate the main directory.
	const canonicalQuery = new URLSearchParams()
	if (page > 1) canonicalQuery.set("page", String(page))
	const canonicalSuffix = canonicalQuery.toString()

	return buildMetadata({
		title: page > 1 ? `AI Tool Directory — Page ${page}` : "AI Tool Directory",
		description: search
			? `Search the NEXORA AI tools directory for ${search}. Compare tool profiles, pricing context and practical use cases.`
			: toolsDirectoryDescription,
		path: canonicalSuffix ? `/tools?${canonicalSuffix}` : "/tools",
		noindex: Boolean(category || search),
	})
}

export default async function ToolsDirectoryPage({
	searchParams,
}: Props) {
	const params = await searchParams

	const page = getToolsPage(params.page)
	if (params.page !== undefined) {
		if (page === 1) {
			redirect(buildToolsPath({
				category: params.category?.trim(),
				search: getToolsSearchTerm(params.q),
			}))
		}
		if (params.page !== String(page)) {
			redirect(buildToolsPath({
				category: params.category?.trim(),
				search: getToolsSearchTerm(params.q),
				page,
			}))
		}
	}

	const category = params.category?.trim() || undefined
	const search = getToolsSearchTerm(params.q)

	const categoryRecord = category ? await getToolCategory(category) : null
	if (category && !categoryRecord) notFound()

	const [result, categories] = await Promise.all([
		listToolsDirectory({
			categorySlug: category,
			search: search || undefined,
			page,
		}),
		listToolCategories(),
	])

	const totalPages = Math.max(1, Math.ceil(result.total / result.pageSize))
	if (page > totalPages) {
		redirect(buildToolsPath({ category, search, page: totalPages }))
	}

	const items = result.items as ToolCardData[]

	return (
		<div className="nexora-page relative min-h-screen overflow-hidden pb-24 pt-8 sm:pt-12 lg:pt-16">
			{/* ============================================================
			    AMBIENT BACKGROUND
			============================================================ */}

			<div
				className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
				aria-hidden="true"
			>
				<div className="absolute left-[-14rem] top-[-12rem] h-[34rem] w-[34rem] rounded-full bg-nexora-blue/10 blur-[140px] animate-ambient-pulse" />

				<div
					className="absolute right-[-14rem] top-[18%] h-[32rem] w-[32rem] rounded-full bg-nexora-turquoise/10 blur-[140px] animate-ambient-pulse"
					style={{
						animationDelay: "1.5s",
					}}
				/>

				<div
					className="absolute bottom-[5%] left-[35%] h-[26rem] w-[26rem] rounded-full bg-nexora-vanilla/5 blur-[130px] animate-ambient-pulse"
					style={{
						animationDelay: "3s",
					}}
				/>

				<div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_15%,rgba(7,16,20,0.58)_100%)]" />
			</div>

			<div className="mx-auto flex w-full max-w-content flex-col gap-14 px-4 sm:gap-18 lg:gap-20">
				{/* ========================================================
				    PAGE HERO
				======================================================== */}

				<section className="relative">
					<div
						className="pointer-events-none absolute left-1/2 top-[-6rem] h-[22rem] w-[44rem] -translate-x-1/2 rounded-full bg-nexora-turquoise/8 blur-[130px]"
						aria-hidden="true"
					/>

					<div className="nexora-card nexora-3d relative overflow-hidden rounded-card border border-white/5 px-5 py-12 text-center sm:px-10 sm:py-16 lg:px-16 lg:py-20">
						<div
							className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-nexora-turquoise/50 to-transparent"
							aria-hidden="true"
						/>

						<div
							className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-nexora-blue/10 blur-[90px]"
							aria-hidden="true"
						/>

						<div
							className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-nexora-turquoise/10 blur-[90px]"
							aria-hidden="true"
						/>

						<div className="relative z-10">
							<span className="nexora-badge inline-flex rounded-pill border border-nexora-turquoise/20 bg-nexora-turquoise/5 px-4 py-1.5 text-metadata font-semibold uppercase tracking-[0.14em] text-nexora-cyan">
								NEXORA Intelligence Directory
							</span>

							<h1 className="nexora-glow-text mt-5 text-h1 text-nexora-text">
								Explore AI Tools{" "}
								<span className="nexora-gradient-text">
									Directory
								</span>
							</h1>

							<p className="mx-auto mt-5 max-w-2xl text-body leading-relaxed text-nexora-muted">
								Browse AI agents, automation platforms and
								productivity software with concise product
								summaries, key features and editorial pros and cons.
								Plans and pricing can change, so confirm current details with each provider.
							</p>

							<p className="mx-auto mt-4 max-w-2xl text-small leading-6 text-nexora-muted">
								Learn how NEXORA researches product details, records review freshness,
								and distinguishes hands-on testing from source-led coverage in our{" "}
								<Link href="/editorial-policy" className="font-semibold text-nexora-turquoise underline underline-offset-4 hover:text-nexora-yellow">
									Editorial Policy
								</Link>.
							</p>

							<Link href="/compare" className="mt-4 inline-flex font-semibold text-nexora-turquoise underline underline-offset-4 transition-colors hover:text-nexora-yellow">
								Compare AI tools side by side
							</Link>

							<div className="mx-auto mt-7 h-px w-24 bg-gradient-to-r from-transparent via-nexora-turquoise to-transparent" />

							<div className="mt-7 flex flex-wrap justify-center gap-3">
								<Link
									href={buildToolsPath({ search })}
									aria-current={!category ? "page" : undefined}
									className={`nexora-glass rounded-pill border px-4 py-2 text-caption transition-colors ${!category ? "border-nexora-turquoise/40 text-nexora-turquoise" : "border-white/5 text-nexora-muted hover:border-nexora-turquoise/30"}`}
								>
									All tools
								</Link>
								{categories.map((item) => (
									<Link
										key={item.slug}
										href={buildToolsPath({ category: item.slug, search })}
										aria-current={category === item.slug ? "page" : undefined}
										className={`nexora-glass rounded-pill border px-4 py-2 text-caption transition-colors ${category === item.slug ? "border-nexora-turquoise/40 text-nexora-turquoise" : "border-white/5 text-nexora-muted hover:border-nexora-turquoise/30"}`}
									>
										{item.name}
									</Link>
								))}
							</div>
						</div>
					</div>
				</section>

				{/* ========================================================
				    TOOLS SECTION
				======================================================== */}

				<section className="nexora-section animate-fade-up">
					<div className="flex flex-col gap-8">
						<form action="/tools" method="get" className="flex flex-col gap-3 sm:flex-row">
							{category ? <input type="hidden" name="category" value={category} /> : null}
							<label htmlFor="tools-directory-search" className="sr-only">Search AI tools</label>
							<input
								id="tools-directory-search"
								name="q"
								type="search"
								defaultValue={search}
								maxLength={80}
								placeholder="Search tools by name, purpose or use case"
								className="min-w-0 flex-1 rounded-md border border-nexora-border bg-nexora-surface px-4 py-3 text-body text-nexora-text placeholder:text-nexora-muted-2"
							/>
							<button type="submit" className="rounded-md bg-nexora-blue px-6 py-3 text-small font-semibold text-white hover:bg-nexora-cyan hover:text-nexora-bg">
								Search tools
							</button>
							{search ? (
								<Link href={buildToolsPath({ category })} className="inline-flex items-center justify-center rounded-md border border-nexora-border px-4 py-3 text-small text-nexora-muted hover:text-nexora-text">
									Clear
								</Link>
							) : null}
						</form>
						<SectionHeader
							title={
								categoryRecord
									? `${categoryRecord.name} Tools`
									: search
										? `Search results for “${search}”`
										: "All Tools"
							}
						/>
						<p className="text-small leading-6 text-nexora-muted" aria-live="polite">
							{search
								? `${result.total} matching tool profiles`
								: categoryRecord
									? `${result.total} profiles in the ${categoryRecord.name} category`
									: `Browse ${result.total} AI tool profiles across ${categories.length} categories. Use the filters or search by a product name, task or workflow.`}
						</p>

						{/* TOOL GRID / EMPTY STATE */}

						{items.length > 0 ? (
							<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
								{items.map((tool, index) => (
									<div
										key={tool.slug}
										className="nexora-tool-card nexora-3d animate-card-enter"
										style={{
											animationDelay: `${index * 80}ms`,
										}}
									>
										<ToolCard tool={tool} />
									</div>
								))}
							</div>
						) : (
							<div className="nexora-glass rounded-card border border-white/5 px-6 py-16 text-center sm:px-10">
								<div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-nexora-turquoise/20 bg-nexora-turquoise/5 text-xl">
									✦
								</div>

								<h2 className="mt-5 text-h2 text-nexora-text">
									No AI tools found
								</h2>

								<p className="mx-auto mt-3 max-w-md text-body text-nexora-muted">
									{search
										? `No tools match “${search}”. Try a broader search or choose another category.`
										: "We couldn't find any tools for this category yet. Choose another category or come back soon."}
								</p>
							</div>
						)}

						{/* PAGINATION */}

						{items.length > 0 ? (
							<div className="pt-4">
								<Pagination
									page={page}
									pageSize={result.pageSize}
									total={result.total}
									basePath={buildToolsPath({ category, search })}
								/>
							</div>
						) : null}
					</div>
				</section>


				{!category && !search && page === 1 ? (
					<section className="nexora-glass rounded-card border border-nexora-border px-6 py-8 sm:px-8" aria-labelledby="directory-method-heading">
						<h2 id="directory-method-heading" className="text-h2 font-semibold text-nexora-text">
							How to choose an AI tool with confidence
						</h2>
						<p className="mt-4 max-w-4xl leading-8 text-nexora-muted">
							Start with the task you need to complete, not the longest feature list. Search by product name, purpose or use case, then open the relevant profile to understand what the tool is designed to do, which capabilities it lists and where its limitations matter.
						</p>
						<div className="mt-6 grid gap-6 md:grid-cols-2">
							<div>
								<h3 className="text-h3 font-semibold text-nexora-text">What to compare</h3>
								<ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-nexora-muted">
									<li>Fit for your actual workflow and the quality of its output.</li>
									<li>Required integrations, data access and permission controls.</li>
									<li>Usage limits, likely monthly cost and the work needed to maintain it.</li>
									<li>Export options, support, reliability and a clear way to recover from errors.</li>
								</ul>
							</div>
							<div>
								<h3 className="text-h3 font-semibold text-nexora-text">How to read NEXORA listings</h3>
								<p className="mt-3 leading-7 text-nexora-muted">
									Profiles summarise intended use cases, published product information and editorial strengths or trade-offs. A summary is not a guarantee of performance or a claim of hands-on testing unless the individual review explains its test method. Provider plans and prices can change, so verify current terms with the vendor before buying.
								</p>
							</div>
						</div>
						<p className="mt-6 leading-7 text-nexora-muted">
							Narrow your shortlist with our <Link href="/articles/evaluate-ai-tools-before-paying" className="font-semibold text-nexora-turquoise underline underline-offset-4">AI tool evaluation checklist</Link>, compare options in the <Link href="/compare" className="font-semibold text-nexora-turquoise underline underline-offset-4">side-by-side comparison directory</Link>, or follow the <Link href="/articles/build-ai-workflow-from-scratch" className="font-semibold text-nexora-turquoise underline underline-offset-4">step-by-step AI workflow guide</Link> before connecting software to important business data.
						</p>
					</section>
				) : null}


				{!category && !search && page === 1 ? (
					<section className="nexora-glass rounded-card border border-nexora-border px-6 py-8 sm:px-8" aria-labelledby="tool-research-paths-heading">
						<h2 id="tool-research-paths-heading" className="text-h2 font-semibold text-nexora-text">
							Explore AI tools by task
						</h2>
						<p className="mt-4 max-w-4xl leading-7 text-nexora-muted">
							The best option depends on the work you need to do. Start with a topic guide to understand the main approaches, then compare individual profiles for their published capabilities, limitations and pricing context before choosing a provider.
						</p>
						<nav className="mt-5 flex flex-wrap gap-3" aria-label="Explore AI software topics">
							{[
								{ label: "AI agent builders", href: "/ai-agent-builders" },
								{ label: "AI assistants", href: "/ai-assistants" },
								{ label: "Automation", href: "/automation" },
								{ label: "Business AI", href: "/business-ai" },
								{ label: "AI coding", href: "/ai-coding" },
								{ label: "Future of work", href: "/future-of-work" },
							].map((topic) => (
								<Link key={topic.href} href={topic.href} className="rounded-full border border-nexora-border px-4 py-2 text-small text-nexora-muted transition-colors hover:border-nexora-turquoise/40 hover:text-nexora-turquoise">
									{topic.label}
								</Link>
							))}
						</nav>
						<div className="mt-5 flex flex-wrap gap-5 text-small">
							<Link href="/articles/evaluate-ai-tools-before-paying" className="font-semibold text-nexora-turquoise underline underline-offset-4">AI tool evaluation checklist</Link>
							<Link href="/articles/build-ai-workflow-from-scratch" className="font-semibold text-nexora-turquoise underline underline-offset-4">Build an AI workflow</Link>
							<Link href="/editorial-policy" className="font-semibold text-nexora-turquoise underline underline-offset-4">Editorial review methodology</Link>
						</div>
					</section>
				) : null}

				{/* ========================================================
				    DIRECTORY CTA
				======================================================== */}

				<section className="animate-scale-in">
					<div className="nexora-glass nexora-3d relative overflow-hidden rounded-card border border-white/5 px-6 py-10 text-center sm:px-10 sm:py-14">
						<div
							className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-nexora-blue/10 blur-[90px]"
							aria-hidden="true"
						/>

						<div
							className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-nexora-turquoise/10 blur-[90px]"
							aria-hidden="true"
						/>

						<div className="relative z-10">
							<span className="nexora-badge inline-flex rounded-pill border border-nexora-vanilla/20 bg-nexora-vanilla/5 px-4 py-1.5 text-caption font-semibold uppercase tracking-[0.14em] text-nexora-vanilla">
								NEXORA Research
							</span>

							<h2 className="nexora-glow-text mt-4 text-h2 text-nexora-text">
								Find the right tool for the job
							</h2>

							<p className="mx-auto mt-3 max-w-xl text-body leading-relaxed text-nexora-muted">
								Explore practical AI software selected for
								real workflows, automation and modern
								productivity.
							</p>
						</div>
					</div>
				</section>
			</div>
		</div>
	)
}