import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"

import { prisma } from "../src/lib/prisma"

function assertExpectedDatabase() {
	const connectionString = process.env.DATABASE_URL
	const expectedHost = process.env.EXPECTED_DATABASE_HOST

	if (!connectionString) {
		throw new Error("DATABASE_URL is not configured. No database changes were made.")
	}
	if (!expectedHost) {
		throw new Error("EXPECTED_DATABASE_HOST is not configured. No database changes were made.")
	}

	let actualHost: string
	try {
		actualHost = new URL(connectionString).hostname.toLowerCase()
	} catch {
		throw new Error("DATABASE_URL is not a valid URL. No database changes were made.")
	}

	if (actualHost !== expectedHost.toLowerCase()) {
		throw new Error(
			"Database host mismatch. Expected the previously verified production Neon host; received a different host. No database changes were made.",
		)
	}
}

async function main() {
	assertExpectedDatabase()

	const [articles, categories, authors, tags] = await Promise.all([
		prisma.article.findMany({
			include: {
				category: true,
				 author: true,
				tags: { include: { tag: true } },
				relatedTools: {
					include: {
						tool: { select: { slug: true, name: true } },
					},
				},
			},
			orderBy: { slug: "asc" },
		}),
		prisma.category.findMany({ orderBy: { slug: "asc" } }),
		prisma.author.findMany({ orderBy: { slug: "asc" } }),
		prisma.tag.findMany({ orderBy: { slug: "asc" } }),
	])

	if (articles.length === 0) {
		throw new Error(
			"Backup check failed: no existing articles were returned. Refusing to publish against an unexpected/empty database.",
		)
	}

	const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
	const backupDirectory = resolve(process.cwd(), "backups")
	const backupPath = resolve(
		backupDirectory,
		"nexora-content-before-publish-" + timestamp + ".json",
	)

	await mkdir(backupDirectory, { recursive: true })
	await writeFile(
		backupPath,
		JSON.stringify(
			{
				createdAt: new Date().toISOString(),
					databaseHost: process.env.EXPECTED_DATABASE_HOST,
					purpose: "Pre-publish export of NEXORA articles and linked editorial records",
				recordCounts: {
					articles: articles.length,
					categories: categories.length,
					authors: authors.length,
					tags: tags.length,
				},
				records: { articles, categories, authors, tags },
			},
			null,
			2,
			),
		{ encoding: "utf8", flag: "wx" },
	)

	console.log("Content backup successfully created.")
	console.log("Backup path:", backupPath)
	console.log("Record counts:", {
		articles: articles.length,
		categories: categories.length,
		authors: authors.length,
		tags: tags.length,
	})
}

main()
	.catch((error: unknown) => {
		console.error("Pre-publish content backup failed:", error)
		process.exitCode = 1
	})
	.finally(async () => {
		await prisma.$disconnect()
	})
