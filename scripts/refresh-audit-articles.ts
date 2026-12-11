import "dotenv/config"

import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { prisma } from "../src/lib/prisma"
import { PRIORITY_ARTICLE_REFRESHES_BATCH_FIVE } from "../prisma/priority-article-refresh-batch-five"
import { canonicalArticleRedirectSlugs } from "../src/lib/articleRedirects"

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
  const confirmed = process.env.NEXORA_AUDIT_ARTICLE_REFRESH_CONFIRM === "YES"

  if (apply && !confirmed) {
    throw new Error(
      "Refusing to write. Set NEXORA_AUDIT_ARTICLE_REFRESH_CONFIRM=YES and pass --apply after verifying the production database and backup.",
    )
  }
  if (apply && !process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required for an approved audit article refresh.")
  }

  const slugs = PRIORITY_ARTICLE_REFRESHES_BATCH_FIVE.map((article) => article.slug)
  if (new Set(slugs).size !== slugs.length) {
    throw new Error("Audit article refresh contains duplicate slugs.")
  }
  const redirectOnly = slugs.filter((slug) => canonicalArticleRedirectSlugs.includes(slug))
  if (redirectOnly.length) {
    throw new Error("Audit refresh targets must be canonical slugs: " + redirectOnly.join(", "))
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
  if (missing.length) throw new Error("Audit article targets missing; no changes made: " + missing.join(", "))
  if (existing.length !== slugs.length || existing.some((article) => article.status !== "PUBLISHED")) {
    throw new Error("Expected every configured published audit-targeted article; no changes made.")
  }

  const changed = PRIORITY_ARTICLE_REFRESHES_BATCH_FIVE.flatMap((proposed) => {
    const current = bySlug.get(proposed.slug)
    if (!current) return []
    const differs =
      (proposed.title !== undefined && current.title !== proposed.title) ||
      current.excerpt !== proposed.excerpt ||
      current.content !== proposed.content ||
      current.seoTitle !== proposed.seoTitle ||
      current.seoDescription !== proposed.seoDescription ||
      current.readingTime !== proposed.readingTime
    return differs ? [{ proposed, current }] : []
  })

  console.log(apply ? "APPROVED AUDIT ARTICLE REFRESH" : "DRY RUN ONLY")
  console.log("Matched published articles:", existing.length)
  console.log("Articles requiring update:", changed.length)
  for (const { proposed, current } of PRIORITY_ARTICLE_REFRESHES_BATCH_FIVE.flatMap((proposed) => {
    const current = bySlug.get(proposed.slug)
    return current ? [{ proposed, current }] : []
  })) {
    console.log(
      "- " + proposed.slug + ": " + countWords(current.content) + " -> " +
      countWords(proposed.content) + " words; " + (changed.some((item) => item.proposed.slug === proposed.slug) ? "UPDATE" : "UNCHANGED"),
    )
  }

  if (!apply) {
    console.log("No database changes made.")
    return
  }
  if (changed.length === 0) {
    console.log("Both audit-targeted articles already match; no write needed.")
    return
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  const backupDirectory = resolve(process.cwd(), "backups")
  const backupPath = resolve(backupDirectory, "nexora-audit-articles-before-refresh-" + timestamp + ".json")
  await mkdir(backupDirectory, { recursive: true })
  await writeFile(
    backupPath,
    JSON.stringify({
      createdAt: new Date().toISOString(),
      purpose: "Pre-update snapshot for all configured December audit-targeted articles.",
      records: changed.map(({ current }) => current),
    }, null, 2) + "\n",
    { encoding: "utf8", flag: "wx" },
  )
  console.log("Article backup saved:", backupPath)

  await prisma.$transaction(async (tx) => {
    for (const { proposed, current } of changed) {
      await tx.revision.create({
        data: {
          articleId: current.id,
          title: current.title,
          excerpt: current.excerpt,
          content: current.content,
          editedBy: "NEXORA December 2026 audit remediation",
        },
      })
      await tx.article.update({
        where: { id: current.id },
        data: {
          ...(proposed.title !== undefined ? { title: proposed.title } : {}),
          excerpt: proposed.excerpt,
          content: proposed.content,
          seoTitle: proposed.seoTitle,
          seoDescription: proposed.seoDescription,
          readingTime: proposed.readingTime,
        },
      })
    }
  })

  const verified = await prisma.article.findMany({
    where: { slug: { in: slugs } },
    select: { slug: true, content: true, readingTime: true, status: true },
  })
  if (verified.length !== slugs.length || verified.some((item) => item.status !== "PUBLISHED" || !item.content)) {
    throw new Error("Post-update verification failed for audit-targeted articles.")
  }
  console.log("Updated and verified published articles:", verified.length)
  for (const article of verified) {
    console.log("- " + article.slug + ": " + countWords(article.content) + " words, " + article.readingTime + " min")
  }
  console.log("Existing slugs, authors, categories, tags, related tools, publication dates and feature flags were preserved.")
}

main()
  .catch((error: unknown) => {
    console.error("Audit article refresh failed:", error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
