import "dotenv/config"

import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error("DATABASE_URL is not configured.")

const prisma = new PrismaClient({
  adapter: new PrismaNeon({ connectionString }),
})

const reviewDate = new Date("2026-12-11T00:00:00.000Z")
const updates = [
  {
    slug: "chatgpt",
    description:
      "OpenAI's general-purpose AI assistant supports writing, research, file analysis, coding and multimodal workflows. Available models, tools, usage limits and regional access vary by plan and account; check the provider's current documentation before relying on a specific feature.",
    pros: [
      "Supports a broad range of writing, research and productivity workflows.",
      "Files, multimodal tools and coding capabilities are available on supported plans.",
      "A free plan provides a way to evaluate common tasks before upgrading.",
    ],
    cons: [
      "Models, tools and usage limits vary by plan, account and region.",
      "Generated facts, citations, calculations and code need independent review.",
      "Sensitive information should only be shared after checking the applicable data controls.",
    ],
    features: [
      "Writing and editing",
      "Web search and research",
      "File uploads and analysis",
      "Image creation",
      "Voice features",
      "Projects and custom GPTs",
      "Coding tools",
    ],
  },
  {
    slug: "claude",
    description:
      "Anthropic's general-purpose AI assistant supports writing, document analysis, research and coding workflows. Models, context limits, connected tools and usage allowances vary by plan and product surface; confirm current capabilities in Anthropic's official documentation.",
    pros: [
      "Supports writing, analysis and document-centred workflows.",
      "Projects, Research and Claude Code are available in supported plans and surfaces.",
      "A free plan provides a way to assess common tasks before upgrading.",
    ],
    cons: [
      "Model access, context limits and usage allowances vary by plan.",
      "Generated analysis, citations and code still require independent verification.",
      "Connected tools and advanced workflows may not be available on every account.",
    ],
    features: [
      "Writing and editing",
      "Document uploads and analysis",
      "Research and web search",
      "Projects",
      "Claude Code",
      "Connected tools",
      "Model-specific context options",
    ],
  },
] as const

async function main() {
  const apply = process.argv.includes("--apply")
  const confirmed = process.env.NEXORA_AUDIT_TOOL_REFRESH_CONFIRM === "YES"

  if (apply && !confirmed) {
    throw new Error(
      "Refusing to write. Set NEXORA_AUDIT_TOOL_REFRESH_CONFIRM=YES and pass --apply after verifying the production database and backup.",
    )
  }

  const slugs = updates.map((item) => item.slug)
  const records = await prisma.tool.findMany({
    where: { slug: { in: slugs } },
    include: { category: true, review: true },
  })
  const bySlug = new Map(records.map((record) => [record.slug, record]))
  const missing = slugs.filter((slug) => !bySlug.has(slug))
  if (missing.length) {
    throw new Error("Expected tool profiles missing; no changes made: " + missing.join(", "))
  }
  if (records.length !== 2) {
    throw new Error("Expected exactly two tool profiles; no changes made.")
  }

  const changed = updates.flatMap((proposed) => {
    const current = bySlug.get(proposed.slug)
    if (!current) return []
    const differs =
      current.description !== proposed.description ||
      JSON.stringify(current.pros) !== JSON.stringify(proposed.pros) ||
      JSON.stringify(current.cons) !== JSON.stringify(proposed.cons) ||
      JSON.stringify(current.features) !== JSON.stringify(proposed.features) ||
      current.rating !== null ||
      current.lastReviewedAt?.toISOString() !== reviewDate.toISOString()
    return differs ? [{ proposed, current }] : []
  })

  console.log(apply ? "APPROVED TOOL PROFILE REFRESH" : "DRY RUN ONLY")
  console.log("Matched profiles:", records.length)
  console.log("Profiles requiring update:", changed.length)
  for (const { proposed, current } of changed) {
    console.log(
      "- " + proposed.slug +
      ": date " + (current.lastReviewedAt?.toISOString() ?? "not recorded") +
      " -> " + reviewDate.toISOString() +
      "; numeric rating removed because no published rating rubric was found.",
    )
  }

  if (!apply) {
    console.log("No database changes made.")
    return
  }
  if (changed.length === 0) {
    console.log("Profiles already match the approved source-led refresh; no write needed.")
    return
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  const backupDirectory = resolve(process.cwd(), "backups")
  const backupPath = resolve(
    backupDirectory,
    "nexora-audit-tool-profiles-before-refresh-" + timestamp + ".json",
  )
  await mkdir(backupDirectory, { recursive: true })
  await writeFile(
    backupPath,
    JSON.stringify(
      {
        createdAt: new Date().toISOString(),
        purpose: "Pre-update snapshots of the two audit-targeted tool profiles and their review relations.",
        records: changed.map(({ current }) => current),
      },
      null,
      2,
    ) + "\n",
    { encoding: "utf8", flag: "wx" },
  )
  console.log("Profile backup saved:", backupPath)

  await prisma.$transaction(async (tx) => {
    for (const { proposed } of changed) {
      await tx.tool.update({
        where: { slug: proposed.slug },
        data: {
          description: proposed.description,
          pros: [...proposed.pros],
          cons: [...proposed.cons],
          features: [...proposed.features],
          rating: null,
          lastReviewedAt: reviewDate,
        },
      })
    }
  })

  const verified = await prisma.tool.findMany({
    where: { slug: { in: slugs } },
    select: { slug: true, description: true, rating: true, lastReviewedAt: true },
  })
  if (verified.length !== 2 || verified.some(
    (record) => record.rating !== null || record.lastReviewedAt?.toISOString() !== reviewDate.toISOString(),
  )) {
    throw new Error("Post-update verification failed for one or more tool profiles.")
  }

  console.log("Updated and verified profiles:", verified.length)
  for (const item of verified) {
    console.log("- " + item.slug + ": source review recorded " + item.lastReviewedAt?.toISOString())
  }
  console.log("Numeric ratings were removed rather than presenting an unsupported score.")
}

main()
  .catch((error: unknown) => {
    console.error("Audit tool profile refresh failed:", error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
