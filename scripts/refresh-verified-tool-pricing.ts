import "dotenv/config"
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

const connectionString = process.env.DATABASE_URL
const expectedHost = process.env.EXPECTED_DATABASE_HOST ??
  "ep-soft-night-axzqf4t8-pooler.c-4.us-east-2.aws.neon.tech"
const apply = process.argv.includes("--apply")
const confirmed = process.env.NEXORA_VERIFIED_PRICING_REFRESH_CONFIRM === "YES"
const checkedAt = new Date("2026-12-21T00:00:00.000Z")
const outputDirectory = resolve(process.argv.find((arg) => arg.startsWith("--outdir="))?.split("=")[1] ?? "reports")

if (!connectionString) throw new Error("DATABASE_URL is missing. No database operation was attempted.")
const actualHost = new URL(connectionString).hostname.toLowerCase()
if (actualHost !== expectedHost.toLowerCase()) {
  throw new Error("Unexpected database host. No database operation was attempted.")
}
if (apply && !confirmed) {
  throw new Error("Refusing to write. Set NEXORA_VERIFIED_PRICING_REFRESH_CONFIRM=YES and pass --apply.")
}

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) })

const updates = [
  {
    slug: "ifttt",
    pricing: "Free US$0; Starter US$4.99/mo (US$41.88/year); Pro US$7.99/mo (US$65.88/year); Pro+ US$19.99/mo (US$167.88/year). Annual billing totals are lower than monthly billing; credit allowances and regional offers vary.",
    sourceUrl: "https://ifttt.ai/plans",
  },
  {
    slug: "ideogram",
    pricing: "Free browsing; generation requires paid credits or a plan. Plus US$20/mo or US$16/mo billed annually; Pro US$60/mo or US$48/mo annually; Max US$125/mo or US$99/mo annually; Team US$30/user/mo or US$24/user/mo annually; Enterprise custom. US prices before tax.",
    sourceUrl: "https://docs.ideogram.ai/plans-and-billing/available-plans",
  },
  {
    slug: "writesonic",
    pricing: "Essentials US$79/mo billed annually; Pro US$199/mo billed annually; Scale US$399/mo billed annually; Enterprise custom. These are annual-billing monthly equivalents on the official US pricing page; confirm live billing and plan limits before purchase.",
    sourceUrl: "https://writesonic.com/pricing",
    description: "AI search visibility and SEO/GEO platform for tracking how brands appear in AI search answers, analysing citations and sentiment, and prioritising content, technical SEO and visibility improvements. Plan features and tracked platforms vary by tier.",
  },
] as const

async function main() {
  const slugs = updates.map((item) => item.slug)
  if (new Set(slugs).size !== updates.length) throw new Error("Duplicate pricing targets.")

  const tools = await prisma.tool.findMany({
    where: { slug: { in: slugs } },
    select: {
      id: true, slug: true, name: true, description: true, pricing: true,
      pricingSourceUrl: true, pricingCheckedAt: true, lastReviewedAt: true,
      websiteUrl: true, rating: true, pros: true, cons: true, features: true,
    },
    orderBy: { slug: "asc" },
  })
  if (tools.length !== updates.length) {
    throw new Error("Expected exactly " + updates.length + " matching tool records. Found " + tools.length + "; no writes made.")
  }
  const bySlug = new Map(tools.map((tool) => [tool.slug, tool]))
  const changes = updates.map((item) => {
    const current = bySlug.get(item.slug)
    if (!current) throw new Error("Missing exact target slug " + item.slug + ".")
    return {
      slug: item.slug,
      name: current.name,
      oldPricing: current.pricing,
      newPricing: item.pricing,
      oldSourceUrl: current.pricingSourceUrl,
      newSourceUrl: item.sourceUrl,
      oldCheckedAt: current.pricingCheckedAt?.toISOString() ?? null,
      newCheckedAt: checkedAt.toISOString(),
      descriptionChanged: "description" in item && current.description !== item.description,
      changed: current.pricing !== item.pricing ||
        current.pricingSourceUrl !== item.sourceUrl ||
        current.pricingCheckedAt?.toISOString() !== checkedAt.toISOString() ||
        ("description" in item && current.description !== item.description),
    }
  })

  console.log(apply ? "APPROVED VERIFIED PRICING UPDATE" : "DRY RUN ONLY")
  console.log("Exact tool rows matched:", tools.length)
  console.log("Pricing rows requiring update:", changes.filter((item) => item.changed).length)
  for (const item of changes) console.log(JSON.stringify(item))
  if (!apply) {
    console.log("No database changes made.")
    return
  }

  const backupDirectory = resolve(process.cwd(), "backups")
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  const backupPath = resolve(backupDirectory, "nexora-three-verified-pricing-before-refresh-" + timestamp + ".json")
  await mkdir(backupDirectory, { recursive: true })
  await writeFile(backupPath, JSON.stringify({
    createdAt: new Date().toISOString(),
    purpose: "Pre-update snapshot of three tool profiles whose official pricing sources were rechecked on December 21, 2026.",
    tools,
  }, null, 2) + "\n", { encoding: "utf8", flag: "wx" })
  console.log("Pre-update backup saved:", backupPath)

  await prisma.$transaction(async (tx) => {
    for (const item of updates) {
      await tx.tool.update({
        where: { slug: item.slug },
        data: {
          pricing: item.pricing,
          pricingSourceUrl: item.sourceUrl,
          pricingCheckedAt: checkedAt,
          ...("description" in item ? { description: item.description } : {}),
        },
      })
    }
  }, { timeout: 60_000 })

  const verified = await prisma.tool.findMany({
    where: { slug: { in: slugs } },
    select: { slug: true, name: true, pricing: true, pricingSourceUrl: true, pricingCheckedAt: true, lastReviewedAt: true },
    orderBy: { slug: "asc" },
  })
  if (verified.length !== updates.length ||
      verified.some((tool) =>
        tool.pricingCheckedAt?.toISOString() !== checkedAt.toISOString() ||
        tool.pricingSourceUrl !== updates.find((item) => item.slug === tool.slug)?.sourceUrl ||
        tool.pricing !== updates.find((item) => item.slug === tool.slug)?.pricing
      )) {
    throw new Error("Post-update verification failed for verified pricing records.")
  }

  const report = {
    generatedAt: new Date().toISOString(),
    mode: "APPLIED_AND_VERIFIED",
    profilesUpdated: verified.map((tool) => ({
      slug: tool.slug,
      name: tool.name,
      pricing: tool.pricing,
      sourceUrl: tool.pricingSourceUrl,
      pricingCheckedAt: tool.pricingCheckedAt?.toISOString() ?? null,
      editorialLastReviewedAt: tool.lastReviewedAt?.toISOString() ?? null,
    })),
    backupPath,
    notes: [
      "Only three records were updated because only those official source changes were verified in this refresh.",
      "Other profile pricing dates were not changed or falsely represented as rechecked.",
      "No tools were deleted and no numeric ratings were added.",
    ],
  }
  await mkdir(outputDirectory, { recursive: true })
  await writeFile(resolve(outputDirectory, "verified-tool-pricing-refresh.json"), JSON.stringify(report, null, 2) + "\n", { encoding: "utf8", flag: "w" })
  console.log(JSON.stringify(report, null, 2))
}

main()
  .catch((error: unknown) => {
    console.error("Verified pricing refresh failed:", error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
