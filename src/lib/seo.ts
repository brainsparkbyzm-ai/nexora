import type { Metadata } from "next"
import { siteConfig } from "@/config/site"

export type SeoInput = {
	title: string
	description: string
	path: string // e.g. "/articles/my-slug"
	image?: string | null
	canonicalUrl?: string | null
	type?: "website" | "article"
	noindex?: boolean
}

function removeRepeatedSiteNameSuffix(title: string): string {
	return title.replace(/(\s*\|\s*NEXORA)+$/i, "").trim()
}

/** Builds a Next.js Metadata object with consistent canonical/OG/Twitter tags. */
export function buildMetadata(input: SeoInput): Metadata {
	const pageTitle = removeRepeatedSiteNameSuffix(input.title)
	const url = new URL(input.canonicalUrl ?? input.path, siteConfig.url)

	// NEXORA uses one production canonical host: HTTPS www.
	// Normalize stored/custom canonical URLs as well as generated page URLs.
	url.protocol = "https:"
	url.hostname = "www.nexorahub.space"
	url.port = ""
	url.username = ""
	url.password = ""

	const canonicalUrl = url.toString()
	const image = input.image ?? siteConfig.seoDefaults.defaultOgImage

	return {
		title: pageTitle,
		description: input.description,
		alternates: { canonical: canonicalUrl },
		robots: input.noindex ? { index: false, follow: false } : { index: true, follow: true },
		openGraph: {
			title: pageTitle,
			description: input.description,
			url: canonicalUrl,
			siteName: siteConfig.name,
			type: input.type ?? "website",
			images: image ? [{ url: image }] : undefined,
			locale: siteConfig.locale,
		},
		twitter: {
			card: "summary_large_image",
			title: pageTitle,
			description: input.description,
			...(siteConfig.twitterHandle ? { site: siteConfig.twitterHandle } : {}),
			images: image ? [image] : undefined,
		},
	}
}

// ---------------------------------------------------------------------------
// Structured data (JSON-LD) builders. Only ever fed real, existing content —
// never fabricated ratings/counts (see docs/ARCHITECTURE.md §22).
// ---------------------------------------------------------------------------

export function organizationSchema() {
	return {
		"@context": "https://schema.org",
		"@type": "Organization",
		name: siteConfig.name,
		url: siteConfig.url,
		logo: new URL(siteConfig.logo.mark, siteConfig.url).toString(),
		sameAs: (Object.values(siteConfig.socialLinks) as Array<string | null>).filter((value): value is string => Boolean(value)),
	}
}

export function websiteSchema() {
	return {
		"@context": "https://schema.org",
		"@type": "WebSite",
		name: siteConfig.name,
		url: siteConfig.url,
		potentialAction: {
			"@type": "SearchAction",
			target: `${siteConfig.url}/search?q={search_term_string}`,
			"query-input": "required name=search_term_string",
		},
	}
}

export function articleSchema(article: {
	title: string
	excerpt: string
	slug: string
	heroImage?: string | null
	publishedAt?: Date | null
	updatedAt: Date
	authorName: string
	authorType?: "Person" | "Organization"
	categoryName: string
}) {
	return {
		"@context": "https://schema.org",
		"@type": "Article",
		inLanguage: siteConfig.locale.replace("_", "-"),
		articleSection: article.categoryName,
		headline: article.title,
		description: article.excerpt,
		image: article.heroImage ? [article.heroImage] : undefined,
		datePublished: article.publishedAt?.toISOString(),
		dateModified: article.updatedAt.toISOString(),
		author: { "@type": article.authorType ?? "Person", name: article.authorName },
		publisher: {
			"@type": "Organization",
			name: siteConfig.name,
			logo: { "@type": "ImageObject", url: new URL(siteConfig.logo.mark, siteConfig.url).toString() },
		},
		mainEntityOfPage: new URL(`/articles/${article.slug}`, siteConfig.url).toString(),
	}
}

export function breadcrumbSchema(items: Array<{ name: string; path: string }>) {
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: items.map((item, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: item.name,
			item: new URL(item.path, siteConfig.url).toString(),
		})),
	}
}

export function faqSchema(faqs: Array<{ question: string; answer: string }>) {
	if (faqs.length === 0) return null
	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: faqs.map((faq) => ({
			"@type": "Question",
			name: faq.question,
			acceptedAnswer: { "@type": "Answer", text: faq.answer },
		})),
	}
}

/** Serialize JSON-LD without allowing content to terminate its script element. */
export function serializeJsonLd(value: unknown): string {
	return JSON.stringify(value)
		.replace(/</g, "\\u003c")
		.replace(/>/g, "\\u003e")
		.replace(/&/g, "\\u0026")
		.replace(/\u2028/g, "\\u2028")
		.replace(/\u2029/g, "\\u2029")
}

export function softwareApplicationSchema(tool: {
	name: string
	description: string
	websiteUrl?: string | null
	category?: { name: string } | null
	rating?: number | null
	ratingCount?: number | null
}) {
	const base: Record<string, unknown> = {
		"@context": "https://schema.org",
		"@type": "SoftwareApplication",
		name: tool.name,
		description: tool.description,
		url: tool.websiteUrl || undefined,
		applicationCategory: tool.category?.name || "BusinessApplication",
	}
	// Only attach aggregateRating when we have a *real* rating on file.
	if (tool.rating != null && tool.ratingCount != null && tool.ratingCount > 0) {
		base.aggregateRating = {
			"@type": "AggregateRating",
			ratingValue: tool.rating,
			ratingCount: tool.ratingCount,
		}
	}
	return base
}
