import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"
import { TOOL_PRICING_AUDIT, TOOL_PRICING_AUDIT_DATE } from "../src/data/toolPricingAudit"

const connectionString = process.env.DATABASE_URL
const expectedHost = process.env.EXPECTED_DATABASE_HOST ?? "ep-soft-night-axzqf4t8-pooler.c-4.us-east-2.aws.neon.tech"
const apply = process.argv.includes("--apply")
if (!connectionString) throw new Error("DATABASE_URL is missing.")
const actualHost = new URL(connectionString).hostname.toLowerCase()
if (actualHost !== expectedHost.toLowerCase()) throw new Error("Unexpected database host. No database changes were made.")
if (apply && process.env.NEXORA_TOOL_PRICING_REFRESH_CONFIRM !== "YES") throw new Error("Set NEXORA_TOOL_PRICING_REFRESH_CONFIRM=YES to apply.")

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) })

async function main() {
  const live = await prisma.tool.findMany({
    select: {
      id: true, slug: true, name: true, description: true, pricing: true, pricingSourceUrl: true, pricingCheckedAt: true,
      review: { select: { id: true } },
      _count: { select: { relatedArticles: true, comparisonsA: true, comparisonsB: true, winners: true, affiliateClicks: true } },
    },
    orderBy: { slug: "asc" },
  })
  const liveBySlug = new Map(live.map((item) => [item.slug, item]))
  const missing = Object.keys(TOOL_PRICING_AUDIT).filter((slug) => !liveBySlug.has(slug))
  const unmapped = live.filter((item) => !TOOL_PRICING_AUDIT[item.slug]).map((item) => item.slug)
  if (missing.length || unmapped.length) throw new Error("Pricing audit scope mismatch. Missing live slugs: " + missing.join(", ") + "; unmapped: " + unmapped.join(", ") + ". No changes made.")

  console.log("Tool pricing provenance refresh:", apply ? "APPLY" : "DRY RUN")
  console.log("Live records:", live.length, "Pricing records:", Object.keys(TOOL_PRICING_AUDIT).length)
  console.log("Pricing checked date:", TOOL_PRICING_AUDIT_DATE.toISOString())
  for (const item of live) {
    const entry = TOOL_PRICING_AUDIT[item.slug]!
    const changed = item.pricing !== entry.pricing || item.pricingSourceUrl !== entry.sourceUrl ||
      !item.pricingCheckedAt || item.pricingCheckedAt.getTime() !== TOOL_PRICING_AUDIT_DATE.getTime() ||
      (entry.name && entry.name !== item.name) || (entry.description && entry.description !== item.description)
    console.log(JSON.stringify({
      slug: item.slug, name: entry.name ?? item.name, pricing: entry.pricing,
      sourceUrl: entry.sourceUrl, changed, action: changed ? (apply ? "updated" : "would-update") : "unchanged",
    }))
    if (apply && changed) {
      await prisma.tool.update({
        where: { id: item.id },
        data: {
          ...(entry.name ? { name: entry.name } : {}),
          ...(entry.description ? { description: entry.description } : {}),
          pricing: entry.pricing,
          pricingSourceUrl: entry.sourceUrl,
          pricingCheckedAt: TOOL_PRICING_AUDIT_DATE,
        },
      })
    }
  }

  const duplicate = liveBySlug.get("zapier-premium")
  if (duplicate) {
    const refs = duplicate._count
    const hasDependencies = Boolean(duplicate.review) ||
      refs.relatedArticles + refs.comparisonsA + refs.comparisonsB + refs.winners + refs.affiliateClicks > 0
    if (hasDependencies) {
      console.log("Keeping zapier-premium because dependencies exist:", JSON.stringify(refs))
    } else {
      console.log("Orphan zapier-premium has zero dependent records; legacy URL already redirects to /tools/zapier.")
      if (apply) await prisma.tool.delete({ where: { id: duplicate.id } })
    }
  }
  console.log(apply ? "Pricing provenance applied. Editorial lastReviewedAt dates were not changed." : "Dry run only. No database changes made.")
}
main().catch((error: unknown) => {
  console.error("Tool pricing refresh failed:", error)
  process.exitCode = 1
}).finally(async () => { await prisma.$disconnect() })
