import "dotenv/config"
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { Prisma, PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

const connectionString = process.env.DATABASE_URL
const expectedHost = process.env.EXPECTED_DATABASE_HOST ??
  "ep-soft-night-axzqf4t8-pooler.c-4.us-east-2.aws.neon.tech"
const apply = process.argv.includes("--apply")
const confirmed = process.env.NEXORA_MISSING_TOOL_REVIEWS_CONFIRM === "YES"
const reviewDate = new Date("2026-12-22T00:00:00.000Z")
const outputDirectory = resolve(process.argv.find((arg) => arg.startsWith("--outdir="))?.split("=")[1] ?? "reports")

if (!connectionString) throw new Error("DATABASE_URL is missing. No database operation was attempted.")
const actualHost = new URL(connectionString).hostname.toLowerCase()
if (actualHost !== expectedHost.toLowerCase()) {
  throw new Error("Unexpected database host. No database operation was attempted.")
}
if (apply && !confirmed) {
  throw new Error("Refusing to write. Set NEXORA_MISSING_TOOL_REVIEWS_CONFIRM=YES and pass --apply.")
}

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) })

type ReviewInput = {
  slug: string
  pricing: string
  sourceUrl: string
  description: string
  summary: string
  content: string
  pros: string[]
  cons: string[]
}

const reviews: ReviewInput[] = [
  {
    slug: "chatgpt",
    pricing: "Free; Go from US$8/mo; Plus US$20/mo; Pro from US$100/mo with three usage tiers (US list; regional billing varies)",
    sourceUrl: "https://chatgpt.com/pricing/",
    description: "OpenAI's general-purpose assistant for writing, research, file analysis, image creation, voice and coding workflows. Product capabilities, model access and usage allowances differ by plan, account and region.",
    summary: "A source-led overview of ChatGPT's individual plans, model and tool access, practical workflows and usage boundaries. It is not a controlled benchmark of model accuracy or speed.",
    content: `<p><strong>Editorial method:</strong> This is a source-led product overview based on OpenAI's public pricing and help documentation checked December 22, 2026. NEXORA has not run a controlled benchmark of model quality, speed or reliability for this profile.</p>
<h2>What ChatGPT is for</h2>
<p>ChatGPT is a general-purpose assistant that can help with writing, research, planning, file analysis, data exploration, image creation and coding. The available models, tools and usage limits depend on the subscription tier, account, region and the product surface being used. A feature appearing in the product does not mean every plan receives the same allowance.</p>
<h2>Plan and pricing context</h2>
<p>OpenAI's US pricing page lists Free at no cost, Go from US$8 per month and Plus at US$20 per month. Pro starts from US$100 per month and offers a choice of three usage tiers; confirm the tier and exact price shown in the account or checkout before purchase. Localized billing can show a different currency and amount, and taxes or app-store billing may affect the final charge. Go expands eligible usage for tools, images, uploads and data analysis beyond Free. Plus adds broader access to advanced reasoning and tools. Pro provides higher usage allowances, with the selected tier determining the available capacity.</p>
<p>ChatGPT subscriptions do not include OpenAI API usage. API consumption is billed separately under the developer platform's pricing and terms.</p>
<h2>Where it can help</h2>
<ul>
<li><strong>Writing and planning:</strong> draft, edit, structure ideas and transform supplied material into useful working documents.</li>
<li><strong>Research:</strong> use search and research tools where available, then open cited sources and confirm important claims.</li>
<li><strong>Files and data:</strong> analyse supported documents and spreadsheets, check calculations and reproduce important steps.</li>
<li><strong>Software work:</strong> explain code, help diagnose errors and support repository or coding tasks through eligible tools.</li>
<li><strong>Multimodal tasks:</strong> work with images, voice and other supported media features where the plan and surface allow them.</li>
</ul>
<h2>Limitations and safeguards</h2>
<p>Usage allowances are not a fixed number of messages across every model and tool. Advanced reasoning, voice, image creation, research and coding activity may draw on shared plan allowances. Outputs can contain factual errors, faulty citations, calculation mistakes or insecure code. Verify important claims against primary sources, test code before use, and keep human approval for consequential decisions.</p>
<p>Review data controls and workspace settings before sharing confidential material. Consumer and business plans can have different data and administrative terms. Do not place passwords, access tokens or unnecessary personal information into prompts.</p>
<h2>Editorial view</h2>
<p>ChatGPT is a flexible starting point when one assistant is expected to support several kinds of work. The right tier depends on the frequency of advanced tool use and the specific limits shown in the account. Compare it with alternatives using the same task, source material and acceptance criteria rather than relying on a universal winner claim.</p>
<p><strong>Official sources:</strong> <a href="https://chatgpt.com/pricing/" target="_blank" rel="noopener noreferrer">ChatGPT pricing</a> · <a href="https://help.openai.com/en/articles/11989085-what-is-chatgpt-go" target="_blank" rel="noopener noreferrer">ChatGPT Go details</a> · <a href="https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus" target="_blank" rel="noopener noreferrer">ChatGPT Plus details</a> · <a href="https://help.openai.com/en/articles/9793128-about-chatgpt-pro-tiers" target="_blank" rel="noopener noreferrer">ChatGPT Pro tiers</a>.</p>`,
    pros: [
      "Combines writing, research, file analysis, image, voice and coding workflows in one assistant.",
      "Multiple individual plans make it possible to start free and increase usage when needed.",
      "Research, file and data tools can support more involved tasks when available on the account."
    ],
    cons: [
      "Model and tool access, weekly allowances and regional prices vary by plan and account.",
      "Generated facts, citations, calculations and code need independent verification.",
      "API usage is billed separately from ChatGPT subscriptions."
    ]
  },
  {
    slug: "claude",
    pricing: "Free; Pro US$20/mo or US$17/mo annual equivalent (US$200 billed upfront); Max US$100/mo; Ultra US$200/mo (US list; tax and region vary)",
    sourceUrl: "https://claude.com/pricing",
    description: "Anthropic's assistant for writing, document analysis, research and coding. Projects, Claude Code, connectors, usage allowances and model access vary by subscription and billing country.",
    summary: "A source-led review of Claude's current individual plans, coding and research features, usage limits and account considerations. It is not a hands-on model-quality benchmark.",
    content: `<p><strong>Editorial method:</strong> This is a source-led product overview based on Anthropic's current pricing and product documentation checked December 22, 2026. NEXORA has not performed a controlled head-to-head model benchmark.</p>
<h2>What Claude is for</h2>
<p>Claude is Anthropic's general-purpose assistant for conversation, writing, analysis, research and software work. It is available on web, desktop and mobile. The provider also offers features such as Projects, Research, connectors and Claude Code, with eligibility depending on the plan and product surface.</p>
<h2>Current individual plan context</h2>
<p>The US pricing page lists Free at US$0, Pro at US$20 per month or an annual equivalent of US$17 per month when US$200 is billed upfront, Max at US$100 per month and Ultra at US$200 per month. Taxes and regional billing may change the final amount. Free has limited usage windows. Pro increases the allowance and includes Claude Code, Projects, Research and additional model access. Max provides five times Pro usage over the stated rolling and weekly windows, while Ultra provides ten times Pro weekly usage; its no-five-hour-limit provision applies to verified accounts.</p>
<p>Max and Ultra also list monthly credits for building on the Claude Platform. Those credits and subscription access are not a substitute for checking separate API billing, usage terms and eligibility before estimating production costs.</p>
<h2>Workflows to evaluate</h2>
<ul>
<li><strong>Long-form writing:</strong> outline, draft and revise documents using a supplied brief and source pack.</li>
<li><strong>Document analysis:</strong> ask questions about uploaded material and verify important statements against the original pages.</li>
<li><strong>Research:</strong> use Research or web search where included, then inspect the actual cited sources for completeness and recency.</li>
<li><strong>Coding:</strong> assess Claude Code on a real repository task, require a reviewable diff and run project tests.</li>
<li><strong>Ongoing projects:</strong> organise repeated work with Projects and eligible connectors, while checking permissions on connected data.</li>
</ul>
<h2>Usage, privacy and limitations</h2>
<p>There is no universal fixed message count: usage depends on model choice, context size, tool use, file size and the current plan limits. Longer conversations and larger files can consume more of the allowance. Treat generated research, code and analysis as drafts to verify, not as independently validated facts.</p>
<p>Before uploading confidential information, review the applicable account's data controls and your organisation's policies. Meeting or document workflows may involve third-party services and permissions. Keep access scoped to the minimum material required.</p>
<h2>Editorial view</h2>
<p>Claude is worth evaluating for document-centred work, longer writing tasks and coding workflows, especially when Projects or Claude Code fit an existing process. Compare it with other assistants using identical source material, prompts, test cases and review criteria. Select a plan based on real usage rather than an assumed message allowance.</p>
<p><strong>Official sources:</strong> <a href="https://claude.com/pricing" target="_blank" rel="noopener noreferrer">Claude plans and pricing</a> · <a href="https://docs.anthropic.com/en/docs/claude-code/overview" target="_blank" rel="noopener noreferrer">Claude Code documentation</a> · <a href="https://support.claude.com/" target="_blank" rel="noopener noreferrer">Claude Help Centre</a>.</p>`,
    pros: [
      "Supports writing, research, document analysis and coding in a unified assistant.",
      "Pro includes Projects, Research and Claude Code; higher tiers add larger usage allowances.",
      "Official plan comparisons explain rolling usage windows and feature eligibility."
    ],
    cons: [
      "Limits vary with model, context size, file size and tool use rather than a simple message count.",
      "Max and Ultra cost substantially more and may not be justified for occasional use.",
      "Generated research, citations and code require independent checking."
    ]
  },
  {
    slug: "github-copilot-free",
    pricing: "Free; limited AI chat and agent allowance; up to 2,000 code completions/month on the current individual Free offer (US pricing page; limits can change)",
    sourceUrl: "https://docs.github.com/en/copilot/get-started/plans",
    description: "GitHub Copilot Free provides entry-level AI coding assistance in supported editors and GitHub surfaces. Inline completion, chat, models and agent allowances are subject to the current Free plan rules.",
    summary: "A source-led look at Copilot Free's coding assistance and monthly limits for individual developers. It is not an independent code-quality or productivity benchmark.",
    content: `<p><strong>Editorial method:</strong> This profile uses GitHub's public plan and billing documentation checked December 22, 2026. It is not a report of independent code-quality testing.</p>
<h2>What Copilot Free provides</h2>
<p>GitHub Copilot Free is an entry-level plan for individual developers who want to try AI coding assistance without a paid subscription. It provides inline code suggestions and limited access to chat and agent capabilities in supported development environments. GitHub's public plan page lists up to 2,000 code completions per month for the Free offer, alongside limited AI chat and agent usage. Model and feature availability can change as GitHub updates the plan.</p>
<h2>What it is useful for</h2>
<ul>
<li><strong>Inline coding:</strong> request code completions as you work in a supported IDE.</li>
<li><strong>Next edits:</strong> use suggestions to continue or adjust nearby code where supported.</li>
<li><strong>Small questions:</strong> ask limited chat questions about an implementation or error.</li>
<li><strong>First evaluation:</strong> test whether AI suggestions fit your language, editor and existing coding habits before paying.</li>
</ul>
<h2>Limits and plan comparison</h2>
<p>Free is intentionally limited compared with paid tiers. Chat, agent and premium-model allowances are restricted, and the plan overview describes automatic model selection rather than the broader selection on paid plans. Copilot Pro and higher individual tiers add more capabilities and monthly AI-credit allowances. Student eligibility is a separate route for verified students and should not be assumed to apply to every account.</p>
<p>Check the current plan page for the allowance that applies to your account; do not rely on old screenshots or historical monthly limits. Usage is separate from GitHub's general repository or Actions quotas.</p>
<h2>Code review and security</h2>
<p>Copilot suggestions may be incomplete, outdated or incorrect. They can introduce bugs, insecure patterns, licensing concerns or code that does not match project conventions. Review every proposed change, run the project's tests and static checks, and inspect dependencies before merging. Never paste secrets or production credentials into prompts. Treat generated code as untrusted input.</p>
<h2>Editorial view</h2>
<p>Copilot Free is a reasonable way for an individual to assess basic inline assistance before committing to a subscription. It is less suitable when a team needs central policy controls, substantial agent usage, premium model choice or predictable higher-volume capacity. Compare the actual time saved after review and correction, not just the number of lines suggested.</p>
<p><strong>Official sources:</strong> <a href="https://github.com/features/copilot/plans" target="_blank" rel="noopener noreferrer">GitHub Copilot plans and pricing</a> · <a href="https://docs.github.com/en/copilot/get-started/plans" target="_blank" rel="noopener noreferrer">Copilot plan documentation</a> · <a href="https://docs.github.com/en/copilot" target="_blank" rel="noopener noreferrer">GitHub Copilot documentation</a>.</p>`,
    pros: [
      "No-cost entry point for trying AI code completions in supported editors.",
      "Useful for small tasks and learning whether inline suggestions fit an existing workflow.",
      "Allows evaluation before moving to a paid individual or organisational plan."
    ],
    cons: [
      "Chat and agent allowances are limited compared with paid plans.",
      "Model selection and premium capabilities are restricted by the Free plan.",
      "Generated code must be reviewed, tested and security-checked before use."
    ]
  },
  {
    slug: "github-copilot",
    pricing: "US$19 per granted seat/month; 1,900 GitHub AI Credits per user/month; organisation credits are pooled and additional usage is US$0.01 per AI Credit",
    sourceUrl: "https://docs.github.com/en/copilot/get-started/plans",
    description: "GitHub Copilot Business is an organisation-focused coding assistant plan with centralised seat management, policy controls and 1,900 AI Credits per granted user each month.",
    summary: "A source-led overview of Copilot Business licensing, pooled AI credits and organisation controls. It is not an independent security or productivity benchmark.",
    content: `<p><strong>Editorial method:</strong> This is a source-led overview based on GitHub's current plan and billing documentation checked December 22, 2026. NEXORA has not conducted a controlled organisational deployment or security benchmark for this profile.</p>
<h2>What Copilot Business is</h2>
<p>GitHub Copilot Business is designed for organisations that want AI coding assistance with centralised seat administration and policy control. It extends the supported Copilot workflows used in IDEs and GitHub, while allowing organisation administrators to manage access, model eligibility and spending controls.</p>
<h2>Current price and AI-credit allowance</h2>
<p>GitHub lists Copilot Business at US$19 per granted seat per month and 1,900 GitHub AI Credits per user per month. Credits contribute to a shared organisational pool. Usage beyond the included pool is billed at US$0.01 per AI Credit. Inline code completions and next-edit suggestions on paid plans are not charged in AI Credits, while agent and other premium interactions can consume credits depending on the feature and model.</p>
<p>Seat charges apply to granted licences, so organisations should review who has an assigned seat and whether it is actively used. The effective monthly cost includes both the licence and any additional metered usage.</p>
<h2>Administration and adoption</h2>
<ul>
<li><strong>Seat management:</strong> assign licences to developers who have a clear use case and review allocation regularly.</li>
<li><strong>Policies:</strong> define which features and models are allowed and which repositories or data types require extra controls.</li>
<li><strong>Budget management:</strong> monitor pooled AI-credit consumption and set spending controls for metered usage.</li>
<li><strong>Engineering workflow:</strong> use code review, test suites and security checks on every AI-assisted change.</li>
</ul>
<h2>Risks and limitations</h2>
<p>AI-generated changes may contain logic errors, insecure code, outdated dependencies or licence issues. Centralised access does not remove the need for code review and secure development practices. Model and feature availability can be restricted by administrator policy. Before enabling the product across a team, clarify how code context is handled, what content exclusions apply and how usage is recorded.</p>
<p>Business licensing is not the same as an individual Copilot Pro subscription. Review whether an organisation already qualifies for a different GitHub Enterprise licensing route before estimating costs. Confirm the current price and AI-credit rules with GitHub because product packaging and billing terms can change.</p>
<h2>Editorial view</h2>
<p>Copilot Business is best evaluated by teams that need managed access and central policy controls across several developers. Run a limited pilot on representative repositories, track review time, defects, usage and developer feedback, then expand only when the controls and costs are understood.</p>
<p><strong>Official sources:</strong> <a href="https://docs.github.com/en/copilot/get-started/plans" target="_blank" rel="noopener noreferrer">GitHub Copilot plans</a> · <a href="https://docs.github.com/en/billing/concepts/product-billing/github-copilot-licenses" target="_blank" rel="noopener noreferrer">Copilot licence billing</a> · <a href="https://docs.github.com/en/copilot" target="_blank" rel="noopener noreferrer">GitHub Copilot documentation</a>.</p>`,
    pros: [
      "Provides organisational seat management and central policy controls.",
      "Includes 1,900 AI Credits per granted seat each month, contributed to a shared pool.",
      "Paid inline code completions and next-edit suggestions do not consume AI Credits."
    ],
    cons: [
      "Licence charges apply per granted seat, so unused seats can increase spend.",
      "Agent and premium usage can exhaust pooled credits and incur metered charges.",
      "Administrators still need policies, code review and repository-specific safeguards."
    ]
  }
]

async function main() {
  const slugs = reviews.map((review) => review.slug)
  if (new Set(slugs).size !== reviews.length) throw new Error("Duplicate tool review targets.")
  const tools = await prisma.tool.findMany({
    where: { slug: { in: slugs } },
    include: { review: true },
    orderBy: { slug: "asc" },
  })
  if (tools.length !== reviews.length) {
    throw new Error("Expected exactly four matching tool records. Found " + tools.length + "; no writes made.")
  }
  const bySlug = new Map(tools.map((tool) => [tool.slug, tool]))
  const missing = slugs.filter((slug) => !bySlug.has(slug))
  if (missing.length) throw new Error("Missing tool records: " + missing.join(", "))

  console.log(apply ? "APPROVED MISSING REVIEW REFRESH" : "DRY RUN ONLY")
  console.log("Exact tool records:", tools.length)
  console.log("Review rows to add/update:", reviews.length)
  console.log("Pricing provenance date:", reviewDate.toISOString())
  for (const review of reviews) {
    const tool = bySlug.get(review.slug)!
    console.log(JSON.stringify({
      slug: review.slug,
      name: tool.name,
      hadReview: Boolean(tool.review),
      existingPricingCheckedAt: tool.pricingCheckedAt?.toISOString() ?? null,
      newPricing: review.pricing,
      sourceUrl: review.sourceUrl,
      newReviewWords: review.content.replace(/<[^>]*>/g, " ").trim().split(/\s+/).length,
    }))
  }
  if (!apply) {
    console.log("No database changes made.")
    return
  }

  const backupDirectory = resolve(process.cwd(), "backups")
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  const backupPath = resolve(backupDirectory, "nexora-missing-tool-reviews-before-refresh-" + timestamp + ".json")
  await mkdir(backupDirectory, { recursive: true })
  await writeFile(backupPath, JSON.stringify({
    createdAt: new Date().toISOString(),
    purpose: "Pre-update snapshot of the four tool rows and their existing review records.",
    tools,
  }, null, 2) + "\n", { encoding: "utf8", flag: "wx" })
  console.log("Backup saved:", backupPath)

  await prisma.$transaction(async (tx) => {
    for (const review of reviews) {
      const tool = bySlug.get(review.slug)!
      await tx.tool.update({
        where: { id: tool.id },
        data: {
          description: review.description,
          pricing: review.pricing,
          pricingSourceUrl: review.sourceUrl,
          pricingCheckedAt: reviewDate,
          lastReviewedAt: reviewDate,
        },
      })
      await tx.review.upsert({
        where: { toolId: tool.id },
        update: {
          rating: null,
          summary: review.summary,
          content: review.content,
          pros: review.pros as Prisma.InputJsonValue,
          cons: review.cons as Prisma.InputJsonValue,
        },
        create: {
          toolId: tool.id,
          rating: null,
          summary: review.summary,
          content: review.content,
          pros: review.pros as Prisma.InputJsonValue,
          cons: review.cons as Prisma.InputJsonValue,
        },
      })
    }
  }, { timeout: 60_000 })

  const verified = await prisma.tool.findMany({
    where: { slug: { in: slugs } },
    include: { review: true },
    orderBy: { slug: "asc" },
  })
  if (verified.length !== reviews.length ||
      verified.some((tool) => !tool.review?.summary || !tool.review.content ||
        tool.pricingCheckedAt?.toISOString() !== reviewDate.toISOString() ||
        tool.lastReviewedAt?.toISOString() !== reviewDate.toISOString() ||
        tool.rating !== null || tool.review.rating !== null)) {
    throw new Error("Post-update verification failed for missing tool reviews.")
  }

  await mkdir(outputDirectory, { recursive: true })
  const report = {
    generatedAt: new Date().toISOString(),
    mode: "APPLIED_AND_VERIFIED",
    updatedProfiles: verified.map((tool) => ({
      slug: tool.slug,
      name: tool.name,
      pricing: tool.pricing,
      pricingCheckedAt: tool.pricingCheckedAt?.toISOString() ?? null,
      lastReviewedAt: tool.lastReviewedAt?.toISOString() ?? null,
      reviewWordCount: tool.review?.content?.replace(/<[^>]*>/g, " ").trim().split(/\s+/).length ?? 0,
      reviewUpdatedAt: tool.review?.updatedAt.toISOString() ?? null,
    })),
    backupPath,
    notes: "Four existing tool records updated; no tools were deleted and no numeric editorial ratings were fabricated.",
  }
  await writeFile(resolve(outputDirectory, "missing-tool-reviews-refresh.json"), JSON.stringify(report, null, 2) + "\n", { encoding: "utf8", flag: "w" })
  console.log(JSON.stringify(report, null, 2))
}

main()
  .catch((error: unknown) => {
    console.error("Missing tool review refresh failed:", error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
