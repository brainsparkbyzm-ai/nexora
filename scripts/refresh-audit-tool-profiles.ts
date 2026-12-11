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
    "slug": "chatgpt",
    "description": "OpenAI's general-purpose AI assistant supports writing, research, file analysis, coding and multimodal workflows. Available models, tools, usage limits and regional access vary by plan and account; check the provider's current documentation before relying on a specific feature.",
    "pros": [
      "Supports a broad range of writing, research and productivity workflows.",
      "Files, multimodal tools and coding capabilities are available on supported plans.",
      "A free plan provides a way to evaluate common tasks before upgrading."
    ],
    "cons": [
      "Models, tools and usage limits vary by plan, account and region.",
      "Generated facts, citations, calculations and code need independent review.",
      "Sensitive information should only be shared after checking the applicable data controls."
    ],
    "features": [
      "Writing and editing",
      "Web search and research",
      "File uploads and analysis",
      "Image creation",
      "Voice features",
      "Projects and custom GPTs",
      "Coding tools"
    ]
  },
  {
    "slug": "claude",
    "description": "Anthropic's general-purpose AI assistant supports writing, document analysis, research and coding workflows. Models, context limits, connected tools and usage allowances vary by plan and product surface; confirm current capabilities in Anthropic's official documentation.",
    "pros": [
      "Supports writing, analysis and document-centred workflows.",
      "Projects, Research and Claude Code are available in supported plans and surfaces.",
      "A free plan provides a way to assess common tasks before upgrading."
    ],
    "cons": [
      "Model access, context limits and usage allowances vary by plan.",
      "Generated analysis, citations and code still require independent verification.",
      "Connected tools and advanced workflows may not be available on every account."
    ],
    "features": [
      "Writing and editing",
      "Document uploads and analysis",
      "Research and web search",
      "Projects",
      "Claude Code",
      "Connected tools",
      "Model-specific context options"
    ]
  },
  {
    "slug": "notion-ai",
    "description": "Notion AI adds AI-assisted writing, workspace search and agent-style tasks to Notion. The current plan comparison lists Notion Agent, meeting notes, Enterprise Search and Research mode with plan-dependent or limited-trial availability; some Custom Agent usage requires separate credits.",
    "pros": [
      "AI capabilities sit alongside existing Notion pages, databases and team knowledge.",
      "Workspace search and meeting-note workflows can reduce context switching.",
      "Plan comparison makes feature availability and data-retention terms visible."
    ],
    "cons": [
      "Some AI features are limited-trial or beta on lower tiers; full access depends on plan.",
      "Custom Agents can require additional credits beyond the workspace subscription.",
      "Answers still need checking against the source page and workspace permissions."
    ],
    "features": [
      "AI writing and editing",
      "Notion Agent",
      "AI meeting notes",
      "Workspace and Enterprise Search",
      "Research mode (plan and beta dependent)",
      "Database autofill",
      "Custom Agents with credit requirements"
    ]
  },
  {
    "slug": "zapier-ai",
    "description": "Zapier connects supported business apps through automated workflows and includes AI steps and agent-related features. Its listed US plans start with 100 tasks per month on Free, 750 on Professional and 2,000 on Team; price, task usage and AI model allowances depend on the selected plan and volume.",
    "pros": [
      "Managed integrations can connect common business applications without custom code.",
      "Multi-step workflows, webhooks and AI steps support more than simple one-trigger automations.",
      "Task-based plans make a small pilot possible before scaling."
    ],
    "cons": [
      "Task counts, premium app access and AI model usage can change the effective monthly cost.",
      "Complex branching and recovery logic need careful testing to avoid duplicate actions.",
      "Connector availability does not guarantee that every trigger or action is included in every plan."
    ],
    "features": [
      "App-to-app workflows",
      "Multi-step Zaps",
      "AI by Zapier steps",
      "Webhooks",
      "Tables and Interfaces",
      "Agent-related workflow features",
      "Execution history and error handling"
    ]
  },
  {
    "slug": "midjourney",
    "description": "Midjourney is an image and video generation service with prompt-based creation, editing, personalization and reference workflows. Basic, Standard, Pro and Mega plans differ in Fast hours, Relax-mode allowances and privacy controls; check the live plan comparison before subscribing.",
    "pros": [
      "Supports prompt-led image creation and iterative visual workflows.",
      "Reference and personalization tools can guide visual consistency.",
      "Multiple subscription tiers offer different generation allowances."
    ],
    "cons": [
      "Generation allowances and privacy features vary by plan.",
      "Prompt results can need repeated iteration and manual editing.",
      "Commercial use and content restrictions must be checked against current terms."
    ],
    "features": [
      "Image generation",
      "Video generation",
      "Image editing",
      "Personalization",
      "Reference workflows",
      "Relax mode on eligible tiers",
      "Stealth Mode on eligible tiers"
    ]
  },
  {
    "slug": "github-copilot-free",
    "description": "GitHub Copilot Free provides limited AI coding assistance inside supported editors and GitHub surfaces. The provider's current plan page lists a monthly allowance for completions and limited AI chat or agent usage; model availability and feature limits can change.",
    "pros": [
      "Free entry point for trying AI assistance in supported development environments.",
      "Works within editor and GitHub workflows used by many teams.",
      "Can be evaluated before choosing a paid plan."
    ],
    "cons": [
      "Monthly completion, chat and agent allowances are limited.",
      "Model selection and advanced features vary by plan and account.",
      "Generated changes still require code review, tests and security checks."
    ],
    "features": [
      "Code completions",
      "Limited chat and agent use",
      "Editor integrations",
      "GitHub workflow assistance",
      "Copilot CLI and app on supported plan surfaces"
    ]
  },
  {
    "slug": "github-copilot-pro",
    "description": "GitHub Copilot Pro is the individual paid tier for broader coding assistance across supported editors and GitHub workflows. GitHub currently lists Pro at US$10 per month, with Pro+ at US$39 and Max at US$100; included AI credits and metered usage differ by tier.",
    "pros": [
      "Integrates code assistance with supported editors and GitHub workflows.",
      "Includes broader usage and model options than the Free plan.",
      "Can support chat, agent tasks and code-review workflows where the chosen plan enables them."
    ],
    "cons": [
      "AI-credit allowances and metered usage can affect the total cost.",
      "Some features depend on editor support or organisation policy.",
      "Developers must still inspect diffs, verify dependencies and run tests."
    ],
    "features": [
      "Code completions",
      "Chat and agent mode",
      "Model selection on supported tiers",
      "Pull-request and code review assistance",
      "Copilot CLI and app",
      "Plan-dependent AI credit allowance"
    ]
  }
] as const
const reviewUpdates = [
  {
    "slug": "notion-ai",
    "summary": "A source-led look at Notion AI's workspace assistant, meeting notes and research features. Current feature access varies by Notion plan, and lower tiers may offer only limited-trial AI access.",
    "content": "<p><strong>Editorial method:</strong> This is a source-led product overview, not a report of independent hands-on testing. It is based on Notion's current public pricing and product information checked December 11, 2026. The plan page can change; confirm the feature matrix and local price before purchase.</p><h2>What Notion AI is for</h2><p>Notion AI adds AI-assisted writing, question answering and workflow features to Notion's workspace. Its value depends on whether a team already maintains useful pages, databases and project information in Notion. If the underlying workspace is incomplete or permissions are poorly maintained, an AI answer will not repair that information architecture.</p><h2>Features and plan access</h2><p>Notion's current pricing comparison lists Notion Agent, AI meeting notes, Enterprise Search and Research mode, but labels several AI capabilities as limited trial on Free and Plus. Business and Enterprise include broader AI availability; some Custom Agent usage requires separate Notion credits. Enterprise Search and beta features may have their own requirements. Do not assume every AI feature is included with a low-tier workspace subscription.</p><h2>Current US price context</h2><table><thead><tr><th>Plan</th><th>Listed price</th><th>AI context</th></tr></thead><tbody><tr><td>Free</td><td>US$0 per seat/month</td><td>Limited-trial AI features shown</td></tr><tr><td>Plus</td><td>US$10 per seat/month</td><td>Limited-trial AI features shown</td></tr><tr><td>Business</td><td>US$20 per seat/month</td><td>Broader AI features listed</td></tr><tr><td>Enterprise</td><td>Contact sales</td><td>Enterprise controls and zero-retention terms are listed</td></tr></tbody></table><p>Prices are provider-listed US figures and may differ by billing period, region, tax and account configuration. Review the <a href=\"https://www.notion.com/pricing\" target=\"_blank\" rel=\"noopener noreferrer\">official Notion plan comparison</a> before subscribing.</p><h2>What to evaluate before adopting it</h2><ol><li>Can the assistant retrieve the correct source page and show where an answer came from?</li><li>Does it respect the viewer's existing workspace permissions?</li><li>Are meeting notes accurate enough to be edited and approved by participants?</li><li>Do database autofill and agent features behave predictably on your real schemas?</li><li>Do the plan limits, credit costs and data-retention terms fit the information you plan to store?</li></ol><h2>Limitations and privacy</h2><p>AI answers can be incomplete or based on outdated workspace content. Verify important claims against the linked page and keep a named owner for policy documents. Notion's pricing page describes 30-day LLM-provider data retention for non-Enterprise plans and zero retention for Enterprise workspaces; confirm the applicable data terms and service scope before putting confidential material in the workspace.</p><p>Meeting transcription also requires an appropriate consent process. Do not record people merely because an AI note-taker is available. Review workspace sharing, guest access and connected-app permissions as part of rollout.</p><h2>Editorial view</h2><p>Notion AI is most relevant when a team already uses Notion as a maintained source of truth and wants assistance inside that workspace. Teams that mainly need general-purpose reasoning, standalone web research or a separate automation service should compare products designed for those jobs. This profile does not claim a controlled feature benchmark or a personal test of the service.</p><p>Sources: <a href=\"https://www.notion.com/pricing\" target=\"_blank\" rel=\"noopener noreferrer\">Notion pricing and plan comparison</a> · <a href=\"https://www.notion.com/help\" target=\"_blank\" rel=\"noopener noreferrer\">Notion Help Centre</a>.</p>",
    "pros": [
      "AI-assisted writing and knowledge tools are integrated with the Notion workspace.",
      "The plan page explains where AI features are trial, plan-dependent or credit-based.",
      "Workspace permissions and existing pages can provide context for internal questions."
    ],
    "cons": [
      "AI availability differs significantly by plan and some features remain beta or limited trial.",
      "Workspace quality and permissions directly affect answer usefulness and safety.",
      "Teams should confirm data retention, meeting consent and credit requirements."
    ]
  },
  {
    "slug": "zapier-ai",
    "summary": "A source-led analysis of Zapier's app automation and AI workflow features, with current US task allowances, plan starting prices and practical reliability checks.",
    "content": "<p><strong>Editorial method:</strong> This is a source-led product overview, not a hands-on benchmark of a live Zapier account. The information below was checked against Zapier's public pricing and help documentation on December 11, 2026. Confirm plan and task details before purchase.</p><h2>What Zapier does</h2><p>Zapier connects supported web applications through triggers, actions and multi-step workflows known as Zaps. AI steps can help classify, extract or draft information as part of a larger process. This makes Zapier relevant when the main task is moving structured information between services rather than only generating text in a chat window.</p><h2>Current US plan context</h2><table><thead><tr><th>Plan</th><th>Starting price</th><th>Included tasks shown</th></tr></thead><tbody><tr><td>Free</td><td>US$0/month</td><td>100 tasks/month</td></tr><tr><td>Professional</td><td>From US$19.99/month</td><td>750 tasks/month</td></tr><tr><td>Team</td><td>From US$69/month</td><td>2,000 tasks/month</td></tr><tr><td>Enterprise</td><td>Contact sales</td><td>Custom annual task limits</td></tr></tbody></table><p>These are starting figures on Zapier's current pricing page. Task volume, billing period, premium apps, user count, usage and add-ons can change the actual bill. Use the provider's live <a href=\"https://zapier.com/pricing\" target=\"_blank\" rel=\"noopener noreferrer\">pricing calculator and plan comparison</a> for your expected volume.</p><h2>AI steps and usage</h2><p>Zapier's current AI-by-Zapier help material distinguishes standard, advanced and premium model tiers. The documentation lists different task multipliers for these tiers, so a workflow using a more capable model may consume its task allowance faster than a basic step. Confirm the current multiplier and plan eligibility in the <a href=\"https://help.zapier.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Zapier Help Centre</a> rather than assuming each AI action costs one task.</p><h2>What to test in a real workflow</h2><ol><li>Confirm the exact trigger, action and required fields for each application.</li><li>Test missing values, duplicates, rate limits and temporary downstream failures.</li><li>Check whether a retry can create a second record, payment request or message.</li><li>Inspect execution history to see which step failed and what data was passed.</li><li>Review connected-account permissions and remove access the workflow does not need.</li><li>Estimate monthly tasks using the expected volume plus retries and exceptional runs.</li></ol><h2>Limitations and operating costs</h2><p>A connector list is not a guarantee that every action is available for every app, account or plan. Some connectors or multi-step features require a paid tier. A workflow with several AI steps, loops or repeated retries may use more tasks than its first demo suggests. The total cost also includes time spent designing, monitoring and repairing workflows.</p><p>Use ordinary rules for deterministic decisions and reserve AI for ambiguous text, classification or drafting. Validate output before writing it to a system of record. Keep a person in the loop for external customer messages, financial actions, account changes and destructive operations.</p><h2>Editorial view</h2><p>Zapier is worth evaluating when you want managed connections between supported applications and a visual way to orchestrate recurring processes. It may be less suitable when you need deep custom logic, a self-hosted runtime or extensive control over infrastructure. Compare it with Make, n8n and custom code using the same workflow and failure cases rather than comparing marketing checklists.</p><p>Sources: <a href=\"https://zapier.com/pricing\" target=\"_blank\" rel=\"noopener noreferrer\">Zapier pricing</a> · <a href=\"https://help.zapier.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Zapier Help Centre</a>.</p>",
    "pros": [
      "Connects supported business apps through managed trigger and action workflows.",
      "Multi-step Zaps, webhooks and AI steps support a range of workflow patterns.",
      "Task allowances and plan tiers are documented by the provider."
    ],
    "cons": [
      "Task multipliers, premium app access and plan eligibility affect total cost.",
      "Retries and duplicate events need explicit safeguards and testing.",
      "A managed connector catalogue does not guarantee every app action is available."
    ]
  },
  {
    "slug": "midjourney",
    "summary": "A source-led product analysis of Midjourney image and video generation, current subscription pricing, generation allowances and privacy differences across tiers.",
    "content": "<p><strong>Editorial method:</strong> This is a source-led product overview, not a report of independent hands-on testing or a comparative image-quality benchmark. It uses Midjourney's current pricing page and plan documentation, checked December 11, 2026.</p><h2>What Midjourney provides</h2><p>Midjourney is a subscription service for generating and editing images and video through prompt-led and reference-based workflows. Its suitability depends on the visual style, editing precision, output format, privacy requirements and volume of work that a creator needs. A polished example image is not enough to establish consistency across a full production brief.</p><h2>Current subscription pricing</h2><table><thead><tr><th>Plan</th><th>Monthly billing</th><th>Annual-billing equivalent</th></tr></thead><tbody><tr><td>Basic</td><td>US$10/month</td><td>US$8/month, billed US$96/year</td></tr><tr><td>Standard</td><td>US$30/month</td><td>US$24/month, billed US$288/year</td></tr><tr><td>Pro</td><td>US$60/month</td><td>US$48/month, billed US$576/year</td></tr><tr><td>Mega</td><td>US$120/month</td><td>US$96/month, billed US$1,152/year</td></tr></tbody></table><p>Midjourney advertises a 20% annual-billing discount; the annual amount is paid upfront. Generation allowances are expressed in Fast GPU hours and estimated output counts, which vary with model, settings and job type.</p><h2>Important plan differences</h2><ul><li>Basic includes a limited Fast allowance and does not include unlimited image Relax mode.</li><li>Standard, Pro and Mega include unlimited image generation in Relax mode, subject to the service's fair-use and speed conditions.</li><li>Unlimited video generation in Relax mode is limited to Pro and Mega.</li><li>Stealth Mode for keeping creations private is limited to Pro and Mega.</li></ul><p>Check the live <a href=\"https://www.midjourney.com/pricing\" target=\"_blank\" rel=\"noopener noreferrer\">Midjourney pricing page</a> and <a href=\"https://docs.midjourney.com/hc/en-us/articles/27870484040333-Comparing-Midjourney-Plans\" target=\"_blank\" rel=\"noopener noreferrer\">official plan comparison</a> for the latest allowances.</p><h2>How to evaluate the output fairly</h2><p>Use a documented creative brief that specifies the audience, subject, aspect ratio, style, required objects and intended use. Generate multiple variations and record the prompt, version, settings and edits. Test consistency across a series rather than judging one attractive result. Include difficult cases such as exact text, product details, brand colours, hands, charts and composition with space reserved for typography.</p><p>Assess how much manual editing is required before the asset is publishable. A result that looks compelling at thumbnail size may contain incorrect lettering, distorted product details or inconsistent characters when examined closely. For a repeatable production process, keep a prompt log and define an approval checklist.</p><h2>Privacy, commercial use and limitations</h2><p>Stealth Mode is not included on every tier. Confirm whether your work is public or private under the specific plan and settings you select. Review the current subscription terms and content policies for commercial rights, prohibited subjects and the handling of uploaded reference material. Do not upload client-owned or personal imagery unless you have permission.</p><p>Generated outputs may need conventional editing, design review and rights checks. Midjourney is not a substitute for a licensed asset library or a guaranteed text-layout tool. If your project depends on precise typography, editable vector elements or brand-template control, compare specialist design tools as well.</p><h2>Editorial view</h2><p>Midjourney is worth evaluating for prompt-led visual creation, image iteration and video generation. Choose a plan based on the volume and privacy controls your project actually needs, not on a headline feature count. This profile does not claim independent hands-on testing; it provides a source-led framework readers can reproduce with their own brief.</p><p>Sources: <a href=\"https://www.midjourney.com/pricing\" target=\"_blank\" rel=\"noopener noreferrer\">Midjourney pricing</a> · <a href=\"https://docs.midjourney.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Midjourney documentation</a>.</p>",
    "pros": [
      "Supports prompt-led image creation, editing and video workflows.",
      "Standard and higher tiers include unlimited image generation in Relax mode.",
      "Higher tiers add private creation and additional video Relax allowances."
    ],
    "cons": [
      "Generation capacity, privacy and Relax features depend on plan.",
      "Creative outputs need review and often require manual editing.",
      "Commercial use and uploaded-reference permissions need checking."
    ]
  }
] as const

async function main() {
  const apply = process.argv.includes("--apply")
  const confirmed = process.env.NEXORA_AUDIT_TOOL_REFRESH_CONFIRM === "YES"

  if (apply && !confirmed) {
    throw new Error("Refusing to write. Set NEXORA_AUDIT_TOOL_REFRESH_CONFIRM=YES and pass --apply after verifying the production database and backup.")
  }

  const allTools = await prisma.tool.findMany({
    include: { category: true, review: true },
    orderBy: { slug: "asc" },
  })
  if (allTools.length !== 50) {
    throw new Error("Expected 50 directory records; found " + allTools.length + ". No changes made.")
  }

  const slugs = updates.map((item) => item.slug)
  const bySlug = new Map(allTools.map((record) => [record.slug, record]))
  const missing = slugs.filter((slug) => !bySlug.has(slug))
  if (missing.length) throw new Error("Expected reviewed profiles missing; no changes made: " + missing.join(", "))

  const changedProfiles = updates.filter((proposed) => {
    const current = bySlug.get(proposed.slug)!
    return current.description !== proposed.description ||
      JSON.stringify(current.pros) !== JSON.stringify(proposed.pros) ||
      JSON.stringify(current.cons) !== JSON.stringify(proposed.cons) ||
      JSON.stringify(current.features) !== JSON.stringify(proposed.features) ||
      current.rating !== null ||
      current.lastReviewedAt?.toISOString() !== reviewDate.toISOString()
  })

  const changedRatingCount = allTools.filter((item) => item.rating !== null).length
  const reviewRatingCount = await prisma.review.count({ where: { rating: { not: null } } })
  const changedReviews = reviewUpdates.filter((proposed) => {
    const current = bySlug.get(proposed.slug)?.review
    return !current ||
      current.rating !== null ||
      current.summary !== proposed.summary ||
      current.content !== proposed.content ||
      JSON.stringify(current.pros) !== JSON.stringify(proposed.pros) ||
      JSON.stringify(current.cons) !== JSON.stringify(proposed.cons)
  })

  console.log(apply ? "APPROVED DIRECTORY AND REVIEW REFRESH" : "DRY RUN ONLY")
  console.log("Directory records checked:", allTools.length)
  console.log("Verified profiles to refresh:", updates.length)
  console.log("Verified profiles requiring content/date update:", changedProfiles.length)
  console.log("Unsupported tool ratings to clear:", changedRatingCount)
  console.log("Unsupported review ratings to clear:", reviewRatingCount)
  console.log("Source-led product analyses to create/update:", changedReviews.length)
  for (const item of updates) {
    const current = bySlug.get(item.slug)!
    console.log("- " + item.slug + ": " + (current.lastReviewedAt?.toISOString() ?? "not reviewed") + " -> " + reviewDate.toISOString())
  }
  if (!apply) {
    console.log("No database changes made.")
    return
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  const backupDirectory = resolve(process.cwd(), "backups")
  const backupPath = resolve(backupDirectory, "nexora-directory-review-before-refresh-" + timestamp + ".json")
  await mkdir(backupDirectory, { recursive: true })
  await writeFile(
    backupPath,
    JSON.stringify({
      createdAt: new Date().toISOString(),
      purpose: "Pre-update backup of all 50 tool profiles and their review relations before December 11 source-led audit remediation.",
      tools: allTools,
    }, null, 2) + "\n",
    { encoding: "utf8", flag: "wx" },
  )
  console.log("Directory backup saved:", backupPath)

  await prisma.$transaction(async (tx) => {
    await tx.tool.updateMany({ where: { rating: { not: null } }, data: { rating: null } })
    await tx.review.updateMany({ where: { rating: { not: null } }, data: { rating: null } })

    for (const proposed of updates) {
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

    for (const proposed of reviewUpdates) {
      const tool = bySlug.get(proposed.slug)!
      await tx.review.upsert({
        where: { toolId: tool.id },
        update: {
          rating: null,
          summary: proposed.summary,
          content: proposed.content,
          pros: [...proposed.pros],
          cons: [...proposed.cons],
        },
        create: {
          toolId: tool.id,
          rating: null,
          summary: proposed.summary,
          content: proposed.content,
          pros: [...proposed.pros],
          cons: [...proposed.cons],
        },
      })
    }
  })

  const [verifiedTools, remainingToolRatings, remainingReviewRatings] = await Promise.all([
    prisma.tool.findMany({
      where: { slug: { in: slugs } },
      select: { slug: true, description: true, rating: true, lastReviewedAt: true },
    }),
    prisma.tool.count({ where: { rating: { not: null } } }),
    prisma.review.count({ where: { rating: { not: null } } }),
  ])
  if (
    verifiedTools.length !== updates.length ||
    verifiedTools.some((item) => item.rating !== null || item.lastReviewedAt?.toISOString() !== reviewDate.toISOString()) ||
    remainingToolRatings !== 0 ||
    remainingReviewRatings !== 0
  ) {
    throw new Error("Post-update verification failed for directory dates or unsupported ratings.")
  }
  const verifiedReviews = await prisma.review.findMany({
    where: { tool: { slug: { in: reviewUpdates.map((item) => item.slug) } } },
    select: { tool: { select: { slug: true } }, rating: true, content: true },
  })
  if (
    verifiedReviews.length !== reviewUpdates.length ||
    verifiedReviews.some((item) => item.rating !== null || !item.content)
  ) {
    throw new Error("Post-update verification failed for the source-led product analyses.")
  }

  console.log("Updated and verified reviewed tool profiles:", verifiedTools.length)
  console.log("All tool directory numeric ratings remaining:", remainingToolRatings)
  console.log("All review numeric ratings remaining:", remainingReviewRatings)
  console.log("Source-led Notion AI, Zapier and Midjourney analyses:", verifiedReviews.length)
  console.log("Unreviewed profile dates were not fabricated; their existing dates remain visible as stale or unrecorded.")
}

main()
  .catch((error: unknown) => {
    console.error("Audit tool profile refresh failed:", error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
