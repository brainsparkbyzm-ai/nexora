import "dotenv/config"

import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"

import { prisma } from "../src/lib/prisma"
import { PRIORITY_ARTICLE_REFRESHES } from "../prisma/priority-article-refresh"
import { PRIORITY_ARTICLE_REFRESHES_BATCH_TWO } from "../prisma/priority-article-refresh-batch-two"
import { PRIORITY_ARTICLE_REFRESHES_BATCH_THREE } from "../prisma/priority-article-refresh-batch-three"
import { PRIORITY_ARTICLE_REFRESHES_BATCH_FOUR } from "../prisma/priority-article-refresh-batch-four"
import { canonicalArticleRedirectSlugs } from "../src/lib/articleRedirects"

const priorityArticleRefreshes = [
	...PRIORITY_ARTICLE_REFRESHES,
	...PRIORITY_ARTICLE_REFRESHES_BATCH_TWO,
	...PRIORITY_ARTICLE_REFRESHES_BATCH_THREE,
	...PRIORITY_ARTICLE_REFRESHES_BATCH_FOUR,
]

function countWords(html: string): number {
	return html
		.replace(/<[^>]*>/g, " ")
		.replace(/&nbsp;/gi, " ")
		.replace(/&amp;/gi, "&")
		.replace(/\s+/g, " ")
		.trim()
		.split(" ")
		.filter(Boolean).length
}

async function main() {
	const apply = process.argv.includes("--apply")
	const confirmed =
		process.env.NEXORA_PRIORITY_ARTICLE_REFRESH_CONFIRM === "YES"

	if (apply && !confirmed) {
		throw new Error(
			"Refusing to write. Set NEXORA_PRIORITY_ARTICLE_REFRESH_CONFIRM=YES and pass --apply after verifying DATABASE_URL and the production backup plan.",
		)
	}

	if (apply && !process.env.DATABASE_URL) {
		throw new Error("DATABASE_URL is required for an approved article refresh.")
	}

	const slugs = priorityArticleRefreshes.map((article) => article.slug)
	if (new Set(slugs).size !== slugs.length) {
		throw new Error("The refresh data contains duplicate article slugs.")
	}

	const redirectOnly = slugs.filter((slug) =>
		canonicalArticleRedirectSlugs.includes(slug),
	)
	if (redirectOnly.length) {
		throw new Error(
			"Aborting. Refresh targets must be canonical article slugs, not redirect-only aliases: " +
				redirectOnly.join(", "),
		)
	}

	const existing = await prisma.article.findMany({
		where: { slug: { in: slugs } },
		select: {
			id: true,
			slug: true,
			title: true,
			excerpt: true,
			content: true,
			status: true,
			readingTime: true,
			seoTitle: true,
			seoDescription: true,
			canonicalUrl: true,
			schemaType: true,
			publishedAt: true,
			createdAt: true,
			updatedAt: true,
			categoryId: true,
			authorId: true,
			featured: true,
			trending: true,
		},
	})

	const bySlug = new Map(existing.map((article) => [article.slug, article]))
	const missing = slugs.filter((slug) => !bySlug.has(slug))
	if (missing.length) {
		throw new Error("Aborting. These target articles were not found: " + missing.join(", "))
	}

	const unpublished = existing.filter((article) => article.status !== "PUBLISHED")
	if (unpublished.length) {
		throw new Error(
			"Aborting. These target records are not published: " +
				unpublished.map((article) => article.slug).join(", "),
		)
	}

	const changed = priorityArticleRefreshes.flatMap((proposed) => {
		const current = bySlug.get(proposed.slug)
		if (!current) return []
		const differs =
			current.excerpt !== proposed.excerpt ||
			current.content !== proposed.content ||
			current.seoTitle !== proposed.seoTitle ||
			current.seoDescription !== proposed.seoDescription ||
			current.readingTime !== proposed.readingTime
		return differs ? [{ proposed, current }] : []
	})

	console.log(apply ? "APPROVED REFRESH" : "DRY RUN ONLY")
	console.log("Matched records:", existing.length)
	console.log("Records requiring update:", changed.length)

	for (const proposed of priorityArticleRefreshes) {
		const current = bySlug.get(proposed.slug)
		if (!current) continue
		const differs = changed.some((item) => item.proposed.slug === proposed.slug)
		console.log(
			"- " +
				proposed.slug +
				": " +
				countWords(current.content) +
				" -> " +
				countWords(proposed.content) +
				" words; " +
				(differs ? "UPDATE" : "UNCHANGED"),
		)
	}

	if (!apply) {
		console.log(
			"\nNo database changes made. Review the target list and backup plan, then rerun with --apply and NEXORA_PRIORITY_ARTICLE_REFRESH_CONFIRM=YES.",
		)
		return
	}

	if (changed.length === 0) {
		console.log("All approved targets already match the refresh data. No revision or database write was needed.")
		return
	}

	const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
	const backupDirectory = resolve(process.cwd(), "backups")
	const backupPath = resolve(
		backupDirectory,
		"nexora-priority-article-refresh-" + timestamp + ".json",
	)

	await mkdir(backupDirectory, { recursive: true })
	await writeFile(
		backupPath,
		JSON.stringify(
			{
				createdAt: new Date().toISOString(),
				purpose: "Pre-update snapshot for the NEXORA priority editorial refresh",
				records: changed.map(({ current }) => current),
			},
			null,
			2,
			),
		{ encoding: "utf8", flag: "wx" },
	)

	console.log("Backup saved:", backupPath)

	await prisma.$transaction(async (tx) => {
		for (const { proposed, current } of changed) {
			await tx.revision.create({
				data: {
					articleId: current.id,
					title: current.title,
					excerpt: current.excerpt,
					content: current.content,
					editedBy: "NEXORA priority editorial refresh",
				},
			})

			await tx.article.update({
				where: { id: current.id },
				data: {
					excerpt: proposed.excerpt,
					content: proposed.content,
					seoTitle: proposed.seoTitle,
					seoDescription: proposed.seoDescription,
					readingTime: proposed.readingTime,
				},
			})
		}
	})

	const changedSlugs = changed.map(({ proposed }) => proposed.slug)
	const updated = await prisma.article.findMany({
		where: { slug: { in: changedSlugs } },
		select: { slug: true, content: true, readingTime: true },
	})
	console.log("Updated records:", updated.length)
	for (const article of updated) {
		console.log(
			"- " +
				article.slug +
				": " +
				countWords(article.content) +
				" words, " +
				article.readingTime +
				" min",
		)
	}
	console.log("Existing slugs, statuses, authors, categories and relations were preserved.")
}

main()
	.catch((error: unknown) => {
		console.error("Priority article refresh failed:", error)
		process.exitCode = 1
	})
	.finally(async () => {
		await prisma.$disconnect()
	})
