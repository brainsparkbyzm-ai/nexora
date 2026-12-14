import "dotenv/config"
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { prisma } from "../src/lib/prisma"
import { SMALL_BUSINESS_TOOLS_ARTICLE_HTML as content } from "../prisma/small-business-tools-refresh-content"

const slug = "ai-tools-for-small-businesses-the-15-tools-worth-paying-for"
const title = "AI Tools for Small Businesses: The 15 Tools Worth Paying For"
const excerpt =
  "Compare 15 AI tools for small businesses across research, writing, design, project management and automation, with use cases, limitations and official pricing links."
const seoTitle = "15 AI Tools for Small Businesses: Practical Buying Guide"
const seoDescription =
  "Explore 15 AI tools for small businesses, what each is useful for, key limitations and official pricing links—plus how to choose without overspending."
const expectedHost = "ep-soft-night-axzqf4t8-pooler.c-4.us-east-2.aws.neon.tech"

function countWords(html: string): number {
  return html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim().split(" ").filter(Boolean).length
}

function assertProductionDatabase() {
  const connection = process.env.DATABASE_URL
  if (!connection) throw new Error("DATABASE_URL missing. No writes performed.")
  let host: string
  try { host = new URL(connection).hostname.toLowerCase() }
  catch { throw new Error("DATABASE_URL invalid. No writes performed.") }
  if (host !== expectedHost) throw new Error("Unexpected production Neon host. No writes performed.")
}

async function main() {
  const apply = process.argv.includes("--apply")
  if (apply && process.env.NEXORA_SMALL_BUSINESS_TOOLS_ARTICLE_CONFIRM !== "YES") {
    throw new Error("Refusing production write without explicit workflow confirmation.")
  }
  assertProductionDatabase()

  const words = countWords(content)
  const toolLinks = [...content.matchAll(/href="\/tools\//g)].length
  const officialLinks = [...content.matchAll(/href="https:\/\//g)].length
  const h2Count = (content.match(/<h2\b/g) ?? []).length
  if (words < 1_500 || toolLinks !== 15 || officialLinks !== 15 || h2Count < 5 ||
      /<script\b|javascript:/i.test(content)) {
    throw new Error("Editorial validation failed: expected 1,500+ words, exactly 15 tool profiles and official provider links.")
  }

  const current = await prisma.article.findUnique({
    where: { slug },
    include: {
      author: true, category: true, tags: { include: { tag: true } },
      relatedTools: { include: { tool: true } },
    },
  })
  if (!current) throw new Error("Target article not found. No changes made.")
  if (current.title !== title || current.status !== "PUBLISHED") {
    throw new Error("Exact title or published status guard failed. No changes made.")
  }

  const readingTime = Math.max(1, Math.ceil(words / 225))
  const changed = current.excerpt !== excerpt || current.content !== content ||
    current.seoTitle !== seoTitle || current.seoDescription !== seoDescription ||
    current.readingTime !== readingTime
  console.log(apply ? "APPROVED SINGLE-ARTICLE REFRESH" : "DRY RUN ONLY")
  console.log("Matched:", current.slug)
  console.log("Existing words:", countWords(current.content))
  console.log("Proposed words:", words)
  console.log("Tool profile links:", toolLinks)
  console.log("Official provider links:", officialLinks)
  console.log("Changes required:", changed)
  if (!apply || !changed) {
    console.log(apply ? "No update required." : "No database changes made.")
    return
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  const directory = resolve(process.cwd(), "backups")
  const backupPath = resolve(directory, "nexora-small-business-tools-before-refresh-" + timestamp + ".json")
  await mkdir(directory, { recursive: true })
  await writeFile(backupPath, JSON.stringify({
    createdAt: new Date().toISOString(),
    purpose: "Pre-update snapshot of the small-business AI tools article and editorial relationships.",
    record: current,
  }, null, 2) + "\n", { encoding: "utf8", flag: "wx" })
  console.log("Single-article backup saved:", backupPath)

  await prisma.$transaction(async (tx) => {
    await tx.revision.create({
      data: {
        articleId: current.id, title: current.title, excerpt: current.excerpt,
        content: current.content,
        editedBy: "NEXORA small-business tools indexing improvement - December 2026",
      },
    })
    await tx.article.update({
      where: { id: current.id },
      data: { excerpt, content, seoTitle, seoDescription, readingTime },
    })
  })

  const verified = await prisma.article.findUnique({
    where: { slug },
    select: {
      slug: true, title: true, content: true, status: true, excerpt: true,
      seoTitle: true, seoDescription: true, readingTime: true, publishedAt: true,
    },
  })
  if (!verified || verified.title !== title || verified.status !== "PUBLISHED" ||
      verified.content !== content || verified.excerpt !== excerpt ||
      verified.seoTitle !== seoTitle || verified.seoDescription !== seoDescription ||
      verified.readingTime !== readingTime ||
      verified.publishedAt?.getTime() !== current.publishedAt?.getTime()) {
    throw new Error("Post-update verification failed.")
  }
  console.log("Updated and verified:", verified.slug)
  console.log("Verified words:", countWords(verified.content))
  console.log("Verified reading time:", verified.readingTime, "minutes")
  console.log("Original title, slug, status, publication date, author, category, tags and related tools preserved.")
}

main()
  .catch((error: unknown) => {
    console.error("Small-business tools article refresh failed:", error)
    process.exitCode = 1
  })
  .finally(async () => { await prisma.$disconnect() })
