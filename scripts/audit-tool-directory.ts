import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

const connectionString = process.env.DATABASE_URL
const expectedHost = process.env.EXPECTED_DATABASE_HOST
if (!connectionString) throw new Error("DATABASE_URL is missing.")
const actualHost = new URL(connectionString).hostname.toLowerCase()
if (expectedHost && actualHost !== expectedHost.toLowerCase()) {
  throw new Error("Unexpected database host. No data was changed.")
}

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) })

async function main() {
  const tools = await prisma.tool.findMany({
    select: {
      slug: true,
      name: true,
      websiteUrl: true,
      pricing: true,
      lastReviewedAt: true,
      rating: true,
      review: { select: { summary: true, rating: true, updatedAt: true } },
      _count: { select: { relatedArticles: true, comparisonsA: true, comparisonsB: true, affiliateClicks: true } },
    },
    orderBy: [{ name: "asc" }, { slug: "asc" }],
  })

  console.log("LIVE TOOL DIRECTORY AUDIT (read-only)")
  console.log("Record count:", tools.length)
  for (const item of tools) {
    const row = {
      slug: item.slug,
      name: item.name,
      websiteUrl: item.websiteUrl,
      pricing: item.pricing,
      lastReviewedAt: item.lastReviewedAt?.toISOString() ?? null,
      hasReview: Boolean(item.review),
      reviewUpdatedAt: item.review?.updatedAt?.toISOString() ?? null,
      reviewHasNumericRating: item.review?.rating !== null && item.review?.rating !== undefined,
      toolHasNumericRating: item.rating !== null,
      references: {
        articles: item._count.relatedArticles,
        comparisonsA: item._count.comparisonsA,
        comparisonsB: item._count.comparisonsB,
        affiliateClicks: item._count.affiliateClicks,
      },
    }
    console.log(JSON.stringify(row))
  }
  console.log("No database changes made.")
}

main().catch((error: unknown) => {
  console.error("Tool directory audit failed:", error)
  process.exitCode = 1
}).finally(async () => {
  await prisma.$disconnect()
})
