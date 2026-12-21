import "dotenv/config"
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { Prisma, PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

const connectionString = process.env.DATABASE_URL
const expectedHost = process.env.EXPECTED_DATABASE_HOST ??
  "ep-soft-night-axzqf4t8-pooler.c-4.us-east-2.aws.neon.tech"
const apply = process.argv.includes("--apply")
const confirmed = process.env.NEXORA_GROK_BUILD_REFRESH_CONFIRM === "YES"
const checkedAt = new Date("2026-12-21T00:00:00.000Z")
const outputDirectory = resolve(process.argv.find((arg) => arg.startsWith("--outdir="))?.split("=")[1] ?? "reports")

if (!connectionString) throw new Error("DATABASE_URL is missing. No database operation was attempted.")
const actualHost = new URL(connectionString).hostname.toLowerCase()
if (actualHost !== expectedHost.toLowerCase()) {
  throw new Error("Unexpected database host. No database operation was attempted.")
}
if (apply && !confirmed) {
  throw new Error("Refusing to write. Set NEXORA_GROK_BUILD_REFRESH_CONFIRM=YES and pass --apply.")
}

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) })

const profiles = [
  {
    slug: "cursor-free",
    name: "Grok Build (formerly Cursor) — Free",
    description: "AI coding agent and editor workflow, now branded as Grok Build and included in The X Subscription. The Free tier provides limited agent and chat usage; paid tiers add model access, usage and development tools. Third-party model usage is billed separately on eligible tiers.",
    pricing: "Free US$0/mo with limited agent and chat requests. New paid plans: Plus US$8/mo; Premium US$30/mo; Super US$100/mo; Ultra US$200/mo. Annual equivalents: Plus US$80/yr, Premium US$300/yr, Super US$1,000/yr, Ultra US$2,000/yr. New plans are part of The X Subscription; third-party model usage on Premium and above is billed separately.",
    sourceUrl: "https://grok.com/pricing",
    summary: "A source-led overview of Grok Build (formerly Cursor), its new X Subscription plans, included coding features and usage limits. This profile distinguishes the current Free tier from older Cursor Hobby and Pro subscriptions; it is not an independent IDE benchmark.",
    content: `<p><strong>Editorial method:</strong> This source-led profile uses the official Grok pricing page and the official account-and-billing documentation checked December 21, 2026. NEXORA has not conducted a controlled code-quality or developer-productivity benchmark.</p>
<h2>What changed</h2>
<p>The product formerly known as Cursor is now presented as Grok Build. The official documentation says Grok Build is part of The X Subscription, a combined plan covering Grok, Grok Build and X. New customers choose one of the current Free, Plus, Premium, Super or Ultra tiers. Existing subscribers may remain on their legacy Cursor plans until they switch or cancel.</p>
<h2>Current plans and prices</h2>
<table><thead><tr><th>Plan</th><th>Monthly price</th><th>Usage context</th></tr></thead><tbody>
<tr><td>Free</td><td>US$0</td><td>Limited chat and agent requests</td></tr>
<tr><td>Plus</td><td>US$8</td><td>Base weekly usage pool</td></tr>
<tr><td>Premium</td><td>US$30</td><td>4× Plus usage</td></tr>
<tr><td>Super</td><td>US$100</td><td>15× Plus usage</td></tr>
<tr><td>Ultra</td><td>US$200</td><td>50× Plus usage</td></tr>
</tbody></table>
<p>Official annual billing equivalents are US$80 for Plus, US$300 for Premium, US$1,000 for Super and US$2,000 for Ultra. Prices exclude applicable taxes. The provider may change plan names, limits and features, so check the live plan page before subscribing.</p>
<h2>What the tiers include</h2>
<p>Free offers limited chat and agent requests. Plus adds a shared usage pool and access to first-party Grok models in Grok Build, but it does not include Auto, Cloud Agents, Automations, Bugbot, Origin or third-party models. Premium and higher add those capabilities. Third-party model usage is billed at the relevant API list price and paid from prepaid credit; it is not included in the monthly subscription price.</p>
<p>Super and Ultra mainly increase the usage allowance and priority access. The official comparison describes their usage as 15× and 50× the Plus allowance respectively. These are provider-defined usage multipliers, not a promise of a fixed number of prompts or coding tasks.</p>
<h2>How to evaluate it</h2>
<ul>
<li>Try the Free tier on a small, representative coding task before selecting a paid plan.</li>
<li>Measure time saved after code review, correction and test execution, not just code generated.</li>
<li>For agent tasks, inspect the complete diff and run the repository's tests, lint and security checks.</li>
<li>Estimate third-party model costs separately on Premium and higher tiers.</li>
</ul>
<h2>Limitations and safeguards</h2>
<p>AI-generated code can contain bugs, insecure patterns, outdated dependencies or incorrect assumptions about a codebase. Require human review before merging or deploying changes. Avoid entering credentials, tokens or confidential source code unless the applicable account controls and organisational policies permit it. The new bundle also includes non-coding X and Grok benefits, so assess whether those are useful rather than treating every subscription feature as an IDE feature.</p>
<h2>Editorial view</h2>
<p>Grok Build is relevant to developers evaluating an AI-assisted editor and agent workflow. The Free tier is a low-commitment trial; Premium and above suit users who specifically need cloud agents, automations or third-party model access. Compare plans using the current official feature table and your actual usage, and distinguish new subscriptions from legacy Cursor terms.</p>
<p><strong>Official sources:</strong> <a href="https://grok.com/pricing" target="_blank" rel="noopener noreferrer">Grok / Grok Build pricing</a> · <a href="https://docs.grok.com/build/agents-window/help/account-and-billing/pricing" target="_blank" rel="noopener noreferrer">Grok Build pricing and legacy-plan documentation</a>.</p>`,
    pros: [
      "The Free tier provides a no-cost way to try limited agent and chat workflows.",
      "The current tier table clearly scales from Plus to Premium, Super and Ultra by usage allowance.",
      "Premium and higher add cloud agents, automations and third-party model access."
    ],
    cons: [
      "The product and plan names changed from Cursor to Grok Build and The X Subscription.",
      "Third-party model usage is billed separately on eligible paid tiers.",
      "Legacy Pro and Pro+ subscriptions are different from plans offered to new customers."
    ]
  },
  {
    slug: "cursor-pro",
    name: "Grok Build (formerly Cursor) — Legacy Pro",
    description: "Legacy individual subscription for the AI coding product formerly known as Cursor and now branded as Grok Build. The US$20/month Pro plan is not offered to new customers; existing subscribers can keep legacy terms until switching or cancelling.",
    pricing: "Legacy Cursor/Grok Build Pro US$20/mo; Pro+ US$60/mo; Ultra US$200/mo. These legacy plans are not available to new customers. Existing subscribers keep their plan and price until they switch or cancel. New customers use The X Subscription plans: Free US$0, Plus US$8, Premium US$30, Super US$100 and Ultra US$200 per month.",
    sourceUrl: "https://docs.grok.com/build/agents-window/help/account-and-billing/pricing",
    summary: "A source-led explanation of the legacy Cursor Pro subscription now associated with Grok Build. It clarifies which prices are retained by existing subscribers and how the new X Subscription differs; it is not an independent IDE benchmark.",
    content: `<p><strong>Editorial method:</strong> This source-led profile uses the official Grok Build account-and-billing documentation checked December 21, 2026. It explains provider-defined legacy plans, not a current offer available to new subscribers.</p>
<h2>Legacy Cursor Pro status</h2>
<p>The official documentation states that Grok Build is part of The X Subscription and that existing subscribers who joined before the new bundle may remain on their legacy plan. Legacy terms continue until the subscriber switches or cancels. The legacy Pro plan is therefore relevant to existing subscribers checking their renewal or deciding whether to move, not to new customers choosing a fresh subscription.</p>
<h2>Legacy prices</h2>
<table><thead><tr><th>Legacy plan</th><th>Monthly price</th><th>Availability</th></tr></thead><tbody>
<tr><td>Hobby</td><td>Free</td><td>Legacy users only; equivalent to current Free in broad plan naming</td></tr>
<tr><td>Pro</td><td>US$20</td><td>Existing subscribers</td></tr>
<tr><td>Pro+</td><td>US$60</td><td>Existing subscribers</td></tr>
<tr><td>Ultra</td><td>US$200</td><td>Existing subscribers</td></tr>
<tr><td>Teams Standard</td><td>US$40/user</td><td>Legacy team subscriptions</td></tr>
<tr><td>Teams Premium</td><td>US$120/user</td><td>Legacy team subscriptions</td></tr>
</tbody></table>
<p>The documentation describes comparable current tiers, but comparable does not mean identical. Legacy Pro is compared with Premium in the new subscription, Pro+ with Super, and legacy Ultra with new Ultra. Their usage pools, included models and feature bundles differ. Existing Pro subscribers can keep the legacy price and plan unless they choose to switch or cancel.</p>
<h2>New plans for new customers</h2>
<p>New customers choose Free (US$0/month), Plus (US$8/month), Premium (US$30/month), Super (US$100/month) or Ultra (US$200/month). Annual billing equivalents are US$80, US$300, US$1,000 and US$2,000 for the paid tiers respectively. Plus includes first-party models at fixed settings but excludes Auto, Cloud Agents, Automations, Bugbot, Origin and third-party models. Premium and higher add those capabilities. Third-party model usage is charged separately at API list price from prepaid credit.</p>
<h2>What existing subscribers should check</h2>
<ul>
<li>Open the account billing page and confirm the exact plan name and renewal amount shown for the account.</li>
<li>Check whether the account remains on legacy Pro or has already switched to The X Subscription.</li>
<li>Compare the features actually used, including model access, usage pools and cloud agents.</li>
<li>Review the switching terms before making a permanent change; the provider says switching cancels the old subscription with a prorated refund.</li>
</ul>
<h2>Editorial view</h2>
<p>This listing should be treated as a legacy-plan reference, not a recommendation for new buyers. New customers should compare the current Grok Build tiers; existing subscribers should use their own billing dashboard and the official legacy-plan documentation to confirm the terms attached to their account.</p>
<p><strong>Official source:</strong> <a href="https://docs.grok.com/build/agents-window/help/account-and-billing/pricing" target="_blank" rel="noopener noreferrer">Grok Build pricing and legacy-plan documentation</a> · <a href="https://grok.com/pricing" target="_blank" rel="noopener noreferrer">Current Grok / Grok Build pricing</a>.</p>`,
    pros: [
      "Clearly documents the US$20 legacy Pro price for existing subscribers.",
      "Explains the difference between legacy Cursor plans and the new X Subscription.",
      "Helps existing subscribers check renewal terms without assuming new customers can buy the old plan."
    ],
    cons: [
      "Legacy Pro and Pro+ are not available to new customers.",
      "Features and usage pools differ from similarly priced or comparable new tiers.",
      "Current new-buyer pricing is bundled with Grok and X rather than sold under the old Cursor plan names."
    ]
  }
] as const

async function main() {
  const slugs = profiles.map((profile) => profile.slug)
  if (new Set(slugs).size !== profiles.length) throw new Error("Duplicate Grok Build profile targets.")
  const existing = await prisma.tool.findMany({
    where: { slug: { in: slugs } },
    include: { review: true },
    orderBy: { slug: "asc" },
  })
  if (existing.length !== profiles.length) {
    throw new Error("Expected exactly two existing product profiles; found " + existing.length + ". No changes made.")
  }
  const bySlug = new Map(existing.map((tool) => [tool.slug, tool]))
  for (const profile of profiles) {
    if (!bySlug.has(profile.slug)) throw new Error("Missing profile " + profile.slug + ".")
  }

  console.log(apply ? "APPROVED GROK BUILD / LEGACY CURSOR REFRESH" : "DRY RUN ONLY")
  console.log("Exact product rows matched:", existing.length)
  console.log("Review records to update:", existing.filter((tool) => Boolean(tool.review)).length)
  for (const profile of profiles) {
    const tool = bySlug.get(profile.slug)!
    console.log(JSON.stringify({
      slug: profile.slug,
      oldName: tool.name,
      newName: profile.name,
      oldSourceUrl: tool.pricingSourceUrl,
      newSourceUrl: profile.sourceUrl,
      previousReview: Boolean(tool.review),
    }))
  }
  if (!apply) {
    console.log("No database changes made.")
    return
  }

  const backupDirectory = resolve(process.cwd(), "backups")
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  const backupPath = resolve(backupDirectory, "nexora-grok-build-cursor-profiles-before-refresh-" + timestamp + ".json")
  await mkdir(backupDirectory, { recursive: true })
  await writeFile(backupPath, JSON.stringify({
    createdAt: new Date().toISOString(),
    purpose: "Full pre-update backup of the two current product records and review rows before correcting the Cursor to Grok Build transition.",
    tools: existing,
  }, null, 2) + "\n", { encoding: "utf8", flag: "wx" })
  console.log("Pre-update backup saved:", backupPath)

  await prisma.$transaction(async (tx) => {
    for (const profile of profiles) {
      const tool = bySlug.get(profile.slug)!
      await tx.tool.update({
        where: { id: tool.id },
        data: {
          name: profile.name,
          description: profile.description,
          pricing: profile.pricing,
          pricingSourceUrl: profile.sourceUrl,
          pricingCheckedAt: checkedAt,
          lastReviewedAt: checkedAt,
        },
      })
      await tx.review.upsert({
        where: { toolId: tool.id },
        update: {
          summary: profile.summary,
          content: profile.content,
          pros: profile.pros as Prisma.InputJsonValue,
          cons: profile.cons as Prisma.InputJsonValue,
        },
        create: {
          toolId: tool.id,
          summary: profile.summary,
          content: profile.content,
          pros: profile.pros as Prisma.InputJsonValue,
          cons: profile.cons as Prisma.InputJsonValue,
        },
      })
    }
  }, { timeout: 60_000 })

  const verified = await prisma.tool.findMany({
    where: { slug: { in: slugs } },
    include: { review: true },
    orderBy: { slug: "asc" },
  })
  if (verified.length !== profiles.length ||
      verified.some((tool) => {
        const profile = profiles.find((item) => item.slug === tool.slug)!
        return tool.name !== profile.name ||
          tool.pricingSourceUrl !== profile.sourceUrl ||
          tool.pricingCheckedAt?.toISOString() !== checkedAt.toISOString() ||
          tool.lastReviewedAt?.toISOString() !== checkedAt.toISOString() ||
          !tool.review?.summary || !tool.review.content
      })) {
    throw new Error("Post-update verification failed for the Grok Build / Cursor profiles.")
  }

  const report = {
    generatedAt: new Date().toISOString(),
    mode: "APPLIED_AND_VERIFIED",
    updatedProfiles: verified.map((tool) => ({
      slug: tool.slug,
      name: tool.name,
      pricing: tool.pricing,
      sourceUrl: tool.pricingSourceUrl,
      pricingCheckedAt: tool.pricingCheckedAt?.toISOString() ?? null,
      lastReviewedAt: tool.lastReviewedAt?.toISOString() ?? null,
      reviewWordCount: tool.review?.content?.replace(/<[^>]*>/g, " ").trim().split(/\s+/).length ?? 0,
      reviewUpdatedAt: tool.review?.updatedAt.toISOString() ?? null,
    })),
    backupPath,
    notes: [
      "The product is now described as Grok Build (formerly Cursor) per the provider's official documentation.",
      "The old Pro and Pro+ entries are explicitly identified as legacy plans unavailable to new customers.",
      "No numeric ratings were added or fabricated.",
    ],
  }
  await mkdir(outputDirectory, { recursive: true })
  await writeFile(resolve(outputDirectory, "grok-build-cursor-profiles-refresh.json"), JSON.stringify(report, null, 2) + "\n", { encoding: "utf8", flag: "w" })
  console.log(JSON.stringify(report, null, 2))
}

main()
  .catch((error: unknown) => {
    console.error("Grok Build profile refresh failed:", error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
