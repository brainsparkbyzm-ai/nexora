/**
 * Reversible archive of the short duplicate ChatGPT review article.
 * Run: node --env-file=.env --import tsx scripts/archive-duplicate-chatgpt-review.ts
 * Creates a JSON backup and Revision before changing the exact published record.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error("DATABASE_URL is not configured.")
const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) })
const slug = "chatgpt-review-2026-is-chatgpt-still-worth-paying-for"
const backupPath = resolve(process.cwd(), "duplicate-chatgpt-review-backup-2026-11-28.json")

async function main() {
  try {
    const row = await prisma.article.findUnique({
      where: { slug },
      select: { id: true, slug: true, title: true, excerpt: true, content: true, heroImage: true, seoTitle: true, seoDescription: true, canonicalUrl: true, status: true, publishedAt: true, updatedAt: true, category: { select: { slug: true } } },
    })
    if (!row) {
      console.log("Duplicate slug is already absent. No database changes needed.")
      return
    }
    if (row.status === "ARCHIVED") {
      console.log("Duplicate is already archived. No database changes needed.")
      return
    }
    if (!row.title.toLowerCase().includes("chatgpt") || !row.title.toLowerCase().includes("review") || row.category.slug !== "ai-assistants" || row.status !== "PUBLISHED") {
      throw new Error("Exact ChatGPT review duplicate was not found in the expected category/status. No changes made.")
    }
    if (existsSync(backupPath)) {
      const backup = JSON.parse(readFileSync(backupPath, "utf8"))
      if (backup.slug !== slug || !String(backup.original?.title ?? "").toLowerCase().includes("chatgpt") || backup.original?.content !== row.content) {
        throw new Error("Existing backup does not match current article. Stop; no changes made.")
      }
      console.log("Existing duplicate backup validated and kept unchanged.")
    } else {
      const backup = {
        createdAt: new Date().toISOString(),
        note: "Original duplicate article fields before archival. Restore only after editorial review.",
        slug,
        original: { ...row, category: undefined },
      }
      writeFileSync(backupPath, JSON.stringify(backup, null, 2) + "\n", { encoding: "utf8", flag: "wx" })
      console.log("Duplicate article backup created: " + backupPath)
    }
    await prisma.$transaction(async (tx) => {
      await tx.revision.create({
        data: { articleId: row.id, title: row.title, excerpt: row.excerpt, content: row.content, editedBy: "NEXORA duplicate-content consolidation 2026-11-28" },
      })
      await tx.article.update({ where: { id: row.id }, data: { status: "ARCHIVED", featured: false, trending: false } })
    }, { maxWait: 10000, timeout: 20000 })
    const verify = await prisma.article.findUnique({ where: { slug }, select: { status: true, featured: true, trending: true } })
    if (!verify || verify.status !== "ARCHIVED" || verify.featured || verify.trending) {
      throw new Error("Post-archive verification failed. Keep the backup and inspect the database.")
    }
    console.log("Duplicate ChatGPT review archived and verified.")
    console.log("A Revision was saved; original content and metadata remain recoverable.")
    console.log("Backup kept at: " + backupPath)
  } finally {
    await prisma.$disconnect()
  }
}
main().catch((error) => { console.error("Safe duplicate archive stopped:", error); process.exitCode = 1 })
