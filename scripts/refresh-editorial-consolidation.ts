import "dotenv/config"
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { prisma } from "../src/lib/prisma"
import { EDITORIAL_REFRESHES } from "../prisma/editorial-consolidation-refresh"
import { canonicalArticleRedirectSlugs } from "../src/lib/articleRedirects"

const EXPECTED_DATABASE_HOST =
  process.env.EXPECTED_DATABASE_HOST ??
  "ep-soft-night-axzqf4t8-pooler.c-4.us-east-2.aws.neon.tech"
const OUTPUT_DIR = resolve(process.argv.find((arg) => arg.startsWith("--outdir="))?.split("=")[1] ?? "reports")

function countWords(html: string): number {
  const plain = html
    .replace(/<script[\\s\\S]*?<\\/script>/gi, " ")
    .replace(/<style[\\s\\S]*?<\\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\\s+/g, " ")
    .trim()
  return plain.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g)?.length ?? 0
}

function renderContent(article: (typeof EDITORIAL_REFRESHES)[number]): string {
  const sections = article.sections.map(([heading, paragraphs]) => {
    return `<h2>${heading}</h2>\\n${paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join("\\n")}\\n`
  }).join("\\n")
  const checklist = `<h2>Practical checklist</h2><ul>${article.takeaways.map((item) => `<li>${item}</li>`).join("")}</ul>`
  const sources = `<h2>Official sources and further reading</h2><p>The following primary sources provide additional documentation for the practices discussed above. Capabilities, policies and guidance can change; check the current source before making a decision.</p><ul>${article.sources.map(([label, url]) => `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a></li>`).join("")}</ul>`
  return `<p>${article.intro}</p>\\n${sections}\\n${checklist}\\n${sources}`
}

async function main() {
  const apply = process.argv.includes("--apply")
  const confirmed = process.env.NEXORA_EDITORIAL_REFRESH_CONFIRM === "YES"
  const connection = process.env.DATABASE_URL
  if (!connection) throw new Error("DATABASE_URL is required. No database connection attempted.")
  let actualHost: string
  try { actualHost = new URL(connection).hostname.toLowerCase() }
  catch { throw new Error("DATABASE_URL is invalid. No database connection attempted.") }
  if (actualHost !== EXPECTED_DATABASE_HOST.toLowerCase()) {
    throw new Error("Unexpected database host. This refresh is restricted to the verified production Neon host.")
  }
  if (apply && !confirmed) throw new Error("Refusing production writes without NEXORA_EDITORIAL_REFRESH_CONFIRM=YES.")

  const slugs = EDITORIAL_REFRESHES.map((article) => article.slug)
  if (new Set(slugs).size !== slugs.length) throw new Error("Duplicate editorial refresh slugs.")
  const redirectTargets = slugs.filter((slug) => canonicalArticleRedirectSlugs.includes(slug))
  if (redirectTargets.length) throw new Error("Cannot edit redirect-only article records: " + redirectTargets.join(", "))

  const existing = await prisma.article.findMany({
    where: { slug: { in: slugs } },
    select: {
      id: true, slug: true, title: true, excerpt: true, content: true, status: true,
      readingTime: true, seoTitle: true, seoDescription: true, canonicalUrl: true,
      publishedAt: true, createdAt: true, updatedAt: true, categoryId: true, authorId: true,
      featured: true, trending: true,
    },
  })
  const bySlug = new Map(existing.map((article) => [article.slug, article]))
  const missing = slugs.filter((slug) => !bySlug.has(slug))
  if (missing.length) throw new Error("Missing target articles. No writes performed: " + missing.join(", "))
  const unpublished = existing.filter((article) => article.status !== "PUBLISHED")
  if (unpublished.length) throw new Error("Expected published records: " + unpublished.map((a) => a.slug).join(", "))

  const prepared = EDITORIAL_REFRESHES.map((article) => {
    const content = renderContent(article)
    const words = countWords(content)
    if (words < 600) throw new Error(`Content quality guard failed for ${article.slug}: ${words} words; at least 600 required.`)
    if (article.sources.length < 3) throw new Error("Each refreshed article requires at least three cited source links: " + article.slug)
    return {
      article,
      content,
      words,
      readingTime: Math.max(1, Math.ceil(words / 225)),
      current: bySlug.get(article.slug)!,
    }
  })
  const changed = prepared.filter(({ article, content, readingTime, current }) =>
    current.title !== article.title ||
    current.excerpt !== article.excerpt ||
    current.content !== content ||
    current.seoTitle !== article.seoTitle ||
    current.seoDescription !== article.seoDescription ||
    current.readingTime !== readingTime
  )

  console.log(apply ? "APPROVED EDITORIAL REFRESH" : "DRY RUN ONLY")
  console.log("Matched published records:", existing.length)
  console.log("Records requiring update:", changed.length)
  for (const item of prepared) {
    console.log(`- ${item.article.slug}: ${countWords(item.current.content)} -> ${item.words} words; ${changed.includes(item) ? "UPDATE" : "UNCHANGED"}`)
  }
  if (!apply) {
    console.log("No database changes made.")
    return
  }
  if (!changed.length) {
    console.log("All approved editorial targets already match. No write needed.")
    return
  }

  const generatedAt = new Date().toISOString()
  const stamp = generatedAt.replace(/[:.]/g, "-")
  const backupPath = resolve(process.cwd(), "backups", `nexora-editorial-consolidation-before-${stamp}.json`)
  await mkdir(resolve(process.cwd(), "backups"), { recursive: true })
  await writeFile(backupPath, JSON.stringify({
    generatedAt,
    purpose: "Pre-update revision snapshot for eight source-led NEXORA editorial guides.",
    records: changed.map(({ current }) => current),
  }, null, 2) + "\\n", { encoding: "utf8", flag: "wx" })
  console.log("Pre-update backup:", backupPath)

  await prisma.$transaction(async (tx) => {
    for (const { article, content, readingTime, current } of changed) {
      await tx.revision.create({
        data: {
          articleId: current.id,
          title: current.title,
          excerpt: current.excerpt,
          content: current.content,
          editedBy: "NEXORA editorial quality consolidation - December 2026",
        },
      })
      await tx.article.update({
        where: { id: current.id },
        data: {
          title: article.title,
          excerpt: article.excerpt,
          content,
          seoTitle: article.seoTitle,
          seoDescription: article.seoDescription,
          readingTime,
        },
      })
    }
  })

  const updated = await prisma.article.findMany({
    where: { slug: { in: changed.map(({ article }) => article.slug) } },
    select: { id: true, slug: true, title: true, excerpt: true, content: true, status: true, readingTime: true, seoTitle: true, seoDescription: true, publishedAt: true },
  })
  const report = {
    generatedAt,
    mode: "APPLIED_AND_VERIFIED",
    matched: existing.length,
    updated: updated.length,
    records: updated.map((record) => ({
      slug: record.slug,
      title: record.title,
      words: countWords(record.content),
      sourceLinks: EDITORIAL_REFRESHES.find((article) => article.slug === record.slug)?.sources.length ?? 0,
      readingTime: record.readingTime,
      status: record.status,
    })),
    backupPath,
    notes: [
      "Eight canonical guide records were refreshed with practical, source-linked material.",
      "Each original record was copied to the revision table before its content was changed.",
      "Publication dates, authors, categories, tags, relationships, feature flags and status were not changed.",
      "This refresh improves editorial completeness; it does not guarantee search ranking or indexing.",
    ],
  }
  if (updated.length !== changed.length || updated.some((record) => record.status !== "PUBLISHED" || countWords(record.content) < 600)) {
    throw new Error("Post-update verification failed. Check backup before any rollback.")
  }
  await mkdir(OUTPUT_DIR, { recursive: true })
  await writeFile(resolve(OUTPUT_DIR, "editorial-consolidation-refresh.json"), JSON.stringify(report, null, 2) + "\\n", { encoding: "utf8", flag: "w" })
  console.log("Updated and verified:", updated.length)
  console.log("Report saved: reports/editorial-consolidation-refresh.json")
}

main()
  .catch((error: unknown) => {
    console.error("Editorial consolidation refresh failed:", error)
    process.exitCode = 1
  })
  .finally(async () => { await prisma.$disconnect() })
