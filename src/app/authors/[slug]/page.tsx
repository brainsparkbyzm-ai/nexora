import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { SectionHeader } from "@/components/ui/SectionHeader"
import { ArticleGrid } from "@/components/article/ArticleGrid"
import { prisma } from "@/lib/prisma"
import { listArticles } from "@/repositories/articleRepository"
import { toArticleCardData } from "@/services/articleService"
import { buildMetadata, serializeJsonLd } from "@/lib/seo"

export const revalidate = 600

type Props = {
	params: Promise<{
		slug: string
	}>
}

type AuthorData = {
	id: string
	slug: string
	name: string
	bio: string | null
	role: string
}

async function getAuthor(slug: string): Promise<AuthorData | null> {
	const author = await prisma.author.findUnique({
		where: {
			slug,
		},
	})

	if (!author) {
		return null
	}

	return {
		id: author.id,
		slug: author.slug,
		name: author.name,
		bio: author.bio,
		role: author.role,
	}
}

export async function generateMetadata({
	params,
}: Props): Promise<Metadata> {
	const { slug } = await params
	const author = await getAuthor(slug)

	if (!author) {
		return {}
	}

	return buildMetadata({
		title: `${author.name} — NEXORA`,
		description:
			author.bio ||
			`Articles by ${author.name} on NEXORA.`,
		path: `/authors/${author.slug}`,
	})
}

export default async function AuthorPage({ params }: Props) {
	const { slug } = await params
	const author = await getAuthor(slug)

	if (!author) {
		notFound()
	}

	const { items, total } = await listArticles({
		authorId: author.id,
		pageSize: 12,
	})

	// Match sitemap behavior: author archives need at least one published article.
	if (total === 0) {
		notFound()
	}

	return (
		<div className="mx-auto w-full max-w-content px-4 py-16">
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: serializeJsonLd({
						"@context": "https://schema.org",
						"@type": "Person",
						name: author.name,
						jobTitle: author.role,
						description: author.bio || undefined,
						url: new URL("/authors/" + author.slug, "https://www.nexorahub.space").toString(),
					}),
				}},
			/>
			<div className="flex flex-col items-center gap-4 text-center">
				<div
					aria-hidden="true"
					className="flex h-24 w-24 items-center justify-center rounded-full border border-nexora-border bg-nexora-surface text-h2 font-semibold text-nexora-cyan"
				>
					{author.name.charAt(0).toUpperCase()}
				</div>

				<h1 className="text-h1 text-nexora-text">
					{author.name}
				</h1>

				<p className="text-small text-nexora-cyan">
					{author.role}
				</p>

				{author.bio ? (
					<p className="max-w-xl text-body text-nexora-muted">
						{author.bio}
					</p>
				) : null}
			</div>

			<section className="mt-14">
				<SectionHeader title="Latest Articles" />

				<ArticleGrid
					articles={items.map(toArticleCardData)}
				/>
			</section>
		</div>
	)
}
