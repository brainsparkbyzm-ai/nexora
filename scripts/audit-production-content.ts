import "dotenv/config"
import { createHash } from "node:crypto"
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

const DATABASE_URL = process.env.DATABASE_URL
const EXPECTED_DATABASE_HOST = process.env.EXPECTED_DATABASE_HOST ??
  "ep-soft-night-axzqf4t8-pooler.c-4.us-east-2.aws.neon.tech"
const outputDirectory = resolve(process.argv.find((arg) => arg.startsWith("--outdir="))?.split("=")[1] ?? "reports")

if (!DATABASE_URL) throw new Error("DATABASE_URL is required. No database connection attempted.")
const actualHost = new URL(DATABASE_URL).hostname.toLowerCase()
if (actualHost !== EXPECTED_DATABASE_HOST.toLowerCase()) {
  throw new Error("Unexpected database host. This audit is restricted to the configured production Neon host.")
}

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString: DATABASE_URL }) })

function stripHtml(value: string): string {
  return value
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
}

function words(value: string): string[] {
  return stripHtml(value).toLowerCase().match(/[a-z0-9][a-z0-9'-]*/g) ?? []
}

function wordCount(value: string): number {
  return words(value).length
}

function externalLinks(value: string): string[] {
  const hrefs = [...value.matchAll(/href\\s*=\\s*["'](https?:\\/\\/[^"'#]+)["']/gi)].map((match) => match[1]!)
  return [...new Set(hrefs.filter((href) => {
    try { return new URL(href).hostname !== "www.nexorahub.space" && new URL(href).hostname !== "nexorahub.space" }
    catch { return false }
  }))]
}

function shingleSet(tokens: string[], size = 4): Set<string> {
  const output = new Set<string>()
  for (let index = 0; index <= tokens.length - size; index++) {
    output.add(tokens.slice(index, index + size).join(" "))
  }
  return output
}

function jaccard(left: Set<string>, right: Set<string>): number {
  if (!left.size || !right.size) return 0
  let intersection = 0
  for (const value of left) if (right.has(value)) intersection++
  return intersection / (left.size + right.size - intersection)
}

function daysSince(value: Date | null | undefined): number | null {
  if (!value) return null
  return Math.floor((Date.now() - value.getTime()) / 86_400_000)
}

async function main() {
  const generatedAt = new Date().toISOString()
  const data = await prisma.$transaction(async (tx) => {
    // Postgres enforces read-only mode for every query in this transaction.
    await tx.$executeRaw`SET TRANSACTION READ ONLY`
    const [articles, tools] = await Promise.all([
      tx.article.findMany({
        where: { status: "PUBLISHED" },
        select: {
          slug: true, title: true, excerpt: true, content: true, status: true,
          publishedAt: true, updatedAt: true, seoTitle: true, seoDescription: true,
          canonicalUrl: true, category: { select: { name: true, slug: true } },
          author: { select: { name: true, slug: true } },
        },
        orderBy: [{ publishedAt: "desc" }, { slug: "asc" }],
      }),
      tx.tool.findMany({
        select: {
          slug: true, name: true, websiteUrl: true, pricing: true, pricingSourceUrl: true,
          pricingCheckedAt: true, lastReviewedAt: true, updatedAt: true, description: true,
          features: true, pros: true, cons: true,
          category: { select: { name: true, slug: true } },
          review: { select: { summary: true, content: true, updatedAt: true, rating: true } },
          _count: { select: { relatedArticles: true, comparisonsA: true, comparisonsB: true, winners: true, affiliateClicks: true } },
        },
        orderBy: [{ name: "asc" }, { slug: "asc" }],
      }),
    ])
    return { articles, tools }
  }, { timeout: 120_000 })

  const articleRows = data.articles.map((article) => {
    const count = wordCount(article.content)
    const links = externalLinks(article.content)
    const publishedDays = daysSince(article.publishedAt)
    return {
      slug: article.slug,
      title: article.title,
      category: article.category.name,
      author: article.author.name,
      wordCount: count,
      excerptWordCount: wordCount(article.excerpt),
      h2Count: (article.content.match(/<h2\\b/gi) ?? []).length,
      externalSourceLinkCount: links.length,
      externalSourceHosts: [...new Set(links.map((link) => { try { return new URL(link).hostname } catch { return "" } }).filter(Boolean))],
      hasSeoTitle: Boolean(article.seoTitle?.trim()),
      hasSeoDescription: Boolean(article.seoDescription?.trim()),
      hasExplicitCanonical: Boolean(article.canonicalUrl?.trim()),
      publishedAt: article.publishedAt?.toISOString() ?? null,
      updatedAt: article.updatedAt.toISOString(),
      daysSincePublish: publishedDays,
      flags: [
        ...(count < 250 ? ["under-250-words-review-manually"] : []),
        ...(count >= 250 && count < 400 ? ["250-399-words-review-for-original-value"] : []),
        ...(links.length === 0 ? ["no-external-source-links-detected"] : []),
        ...(!article.seoTitle?.trim() ? ["missing-seo-title"] : []),
        ...(!article.seoDescription?.trim() ? ["missing-seo-description"] : []),
      ],
      _tokens: words(article.content),
    }
  })

  const exactHashes = new Map<string, string[]>()
  const shingleSets = new Map<string, Set<string>>()
  for (const article of articleRows) {
    const hash = createHash("sha256").update(article._tokens.join(" ")).digest("hex")
    exactHashes.set(hash, [...(exactHashes.get(hash) ?? []), article.slug])
    if (article._tokens.length >= 120) shingleSets.set(article.slug, shingleSet(article._tokens))
  }
  const exactDuplicateGroups = [...exactHashes.values()].filter((slugs) => slugs.length > 1)
  const nearDuplicates: Array<{ leftSlug: string; rightSlug: string; similarity: number }> = []
  const candidates = articleRows.filter((article) => article._tokens.length >= 120)
  for (let i = 0; i < candidates.length; i++) {
    for (let j = i + 1; j < candidates.length; j++) {
      const left = candidates[i]!
      const right = candidates[j]!
      const similarity = jaccard(shingleSets.get(left.slug)!, shingleSets.get(right.slug)!)
      if (similarity >= 0.28) nearDuplicates.push({ leftSlug: left.slug, rightSlug: right.slug, similarity: Number(similarity.toFixed(3)) })
    }
  }
  nearDuplicates.sort((a, b) => b.similarity - a.similarity)

  const toolRows = data.tools.map((tool) => {
    const pricingAgeDays = daysSince(tool.pricingCheckedAt)
    const editorialAgeDays = daysSince(tool.lastReviewedAt)
    const reviewAgeDays = daysSince(tool.review?.updatedAt)
    const featureCount = Array.isArray(tool.features) ? tool.features.length : 0
    const prosCount = Array.isArray(tool.pros) ? tool.pros.length : 0
    const consCount = Array.isArray(tool.cons) ? tool.cons.length : 0
    const reviewWords = tool.review ? wordCount(tool.review.content ?? tool.review.summary ?? "") : 0
    return {
      slug: tool.slug, name: tool.name, category: tool.category.name,
      officialWebsiteUrl: tool.websiteUrl,
      hasPricing: Boolean(tool.pricing?.trim()),
      pricingSourceUrl: tool.pricingSourceUrl,
      pricingCheckedAt: tool.pricingCheckedAt?.toISOString() ?? null,
      pricingAgeDays,
      lastReviewedAt: tool.lastReviewedAt?.toISOString() ?? null,
      editorialAgeDays,
      updatedAt: tool.updatedAt.toISOString(),
      descriptionWordCount: wordCount(tool.description),
      featureCount, prosCount, consCount,
      hasReview: Boolean(tool.review),
      reviewAgeDays, reviewWordCount: reviewWords,
      references: {
        relatedArticles: tool._count.relatedArticles,
        comparisons: tool._count.comparisonsA + tool._count.comparisonsB,
        comparisonWins: tool._count.winners,
        affiliateClicks: tool._count.affiliateClicks,
      },
      flags: [
        ...(!tool.pricing?.trim() ? ["missing-pricing"] : []),
        ...(!tool.pricingSourceUrl?.trim() ? ["missing-pricing-source"] : []),
        ...(!tool.pricingCheckedAt ? ["missing-pricing-check-date"] : pricingAgeDays !== null && pricingAgeDays > 45 ? ["pricing-older-than-45-days"] : []),
        ...(!tool.lastReviewedAt ? ["missing-editorial-review-date"] : editorialAgeDays !== null && editorialAgeDays > 120 ? ["editorial-review-older-than-120-days"] : []),
        ...(!tool.review ? ["missing-review-record"] : []),
        ...(tool.review && reviewAgeDays !== null && reviewAgeDays > 120 ? ["review-record-older-than-120-days"] : []),
        ...(wordCount(tool.description) < 25 ? ["short-description-review"] : []),
      ],
    }
  })

  const articleFlagCounts: Record<string, number> = {}
  for (const article of articleRows) for (const flag of article.flags) articleFlagCounts[flag] = (articleFlagCounts[flag] ?? 0) + 1
  const toolFlagCounts: Record<string, number> = {}
  for (const tool of toolRows) for (const flag of tool.flags) toolFlagCounts[flag] = (toolFlagCounts[flag] ?? 0) + 1

  const report = {
    generatedAt,
    mode: "READ_ONLY",
    databaseHost: actualHost,
    summary: {
      publishedArticles: articleRows.length,
      tools: toolRows.length,
      articlesWithUnder250Words: articleFlagCounts["under-250-words-review-manually"] ?? 0,
      articlesWith250To399Words: articleFlagCounts["250-399-words-review-for-original-value"] ?? 0,
      articlesWithoutExternalLinks: articleFlagCounts["no-external-source-links-detected"] ?? 0,
      exactDuplicateGroups: exactDuplicateGroups.length,
      nearDuplicatePairsAtOrAbove28Percent: nearDuplicates.length,
      toolsMissingPricingSource: toolFlagCounts["missing-pricing-source"] ?? 0,
      toolsMissingPricingDate: toolFlagCounts["missing-pricing-check-date"] ?? 0,
      toolsPricingOlderThan45Days: toolFlagCounts["pricing-older-than-45-days"] ?? 0,
      toolsEditorialReviewOlderThan120Days: toolFlagCounts["editorial-review-older-than-120-days"] ?? 0,
      toolsMissingReviewRecord: toolFlagCounts["missing-review-record"] ?? 0,
    },
    articleFlagCounts,
    toolFlagCounts,
    exactDuplicateGroups,
    nearDuplicatesTop50: nearDuplicates.slice(0, 50),
    articles: articleRows.map(({ _tokens, ...article }) => article),
    tools: toolRows,
    notes: [
      "This report uses database metadata and content structure only; it does not decide that any page should be noindexed or deleted.",
      "Word count, source-link count and similarity are review signals, not Google ranking rules.",
      "Near-duplicate similarity is a 4-word-shingle Jaccard diagnostic; an editor must inspect flagged pages before taking action.",
      "No article, tool, review, timestamp or SEO field was changed."
    ],
  }

  const markdown = [
    "# NEXORA production content quality audit",
    "",
    `Generated: ${generatedAt}`,
    "Mode: READ ONLY — no database writes.",
    "",
    "## Summary",
    "",
    ...Object.entries(report.summary).map(([key, value]) => `- **${key}**: ${value}`),
    "",
    "## Article flags",
    "",
    ...Object.entries(articleFlagCounts).map(([key, value]) => `- ${key}: ${value}`),
    "",
    "## Tool profile flags",
    "",
    ...Object.entries(toolFlagCounts).map(([key, value]) => `- ${key}: ${value}`),
    "",
    "## Exact duplicate groups",
    "",
    ...(exactDuplicateGroups.length ? exactDuplicateGroups.map((slugs) => `- ${slugs.join(" ↔ ")}`) : ["- None detected."]),
    "",
    "## Highest near-duplicate pairs (4-word shingle Jaccard)",
    "",
    ...(report.nearDuplicatesTop50.length ? report.nearDuplicatesTop50.map((pair) => `- ${pair.leftSlug} ↔ ${pair.rightSlug}: ${Math.round(pair.similarity * 100)}%`) : ["- None at or above 28%."]),
    "",
    "## Individual articles",
    "",
    "| Article | Words | Source links | H2s | Flags |",
    "|---|---:|---:|---:|---|",
    ...articleRows.map((article) => `| ${article.slug} | ${article.wordCount} | ${article.externalSourceLinkCount} | ${article.h2Count} | ${article.flags.join(", ") || "—"} |`),
    "",
    "## Individual tool profiles",
    "",
    "| Tool | Pricing checked | Editorial review age (days) | Review words | Flags |",
    "|---|---|---:|---:|---|",
    ...toolRows.map((tool) => `| ${tool.slug} | ${tool.pricingCheckedAt ?? "missing"} | ${tool.editorialAgeDays ?? "missing"} | ${tool.reviewWordCount} | ${tool.flags.join(", ") || "—"} |`),
    "",
    "## Interpretation",
    "",
    ...report.notes.map((note) => `- ${note}`),
    "",
  ].join("\\n")

  await mkdir(outputDirectory, { recursive: true })
  await writeFile(resolve(outputDirectory, "production-content-quality-audit.json"), JSON.stringify(report, null, 2) + "\\n", { flag: "w" })
  await writeFile(resolve(outputDirectory, "production-content-quality-audit.md"), markdown, { flag: "w" })
  console.log(JSON.stringify({ status: "success", mode: "READ_ONLY", outputDirectory, summary: report.summary }, null, 2))
}

main().catch((error: unknown) => {
  console.error("Read-only production audit failed:", error)
  process.exitCode = 1
}).finally(async () => {
  await prisma.$disconnect()
})
