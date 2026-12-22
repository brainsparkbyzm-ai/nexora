import "dotenv/config"
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

const connectionString = process.env.DATABASE_URL
const expectedHost = process.env.EXPECTED_DATABASE_HOST ?? "ep-soft-night-axzqf4t8-pooler.c-4.us-east-2.aws.neon.tech"
const apply = process.argv.includes("--apply")
const confirmed = process.env.NEXORA_SHORT_TOOL_DESCRIPTIONS_CONFIRM === "YES"
const outputDirectory = resolve(process.argv.find((arg) => arg.startsWith("--outdir="))?.split("=")[1] ?? "reports")

if (!connectionString) throw new Error("DATABASE_URL is missing. No database operation was attempted.")
if (new URL(connectionString).hostname.toLowerCase() !== expectedHost.toLowerCase()) {
  throw new Error("Unexpected database host. No database operation was attempted.")
}
if (apply && !confirmed) throw new Error("Refusing to write without NEXORA_SHORT_TOOL_DESCRIPTIONS_CONFIRM=YES.")

const updates = [
  {
    "slug": "activepieces",
    "description": "Activepieces is a visual automation platform for connecting business applications and building multi-step workflows. It is relevant to teams that want to move information between systems, add conditional logic or connect AI services to operational processes. The project offers cloud and self-hosting routes, so deployment, maintenance and security responsibilities differ. Before choosing it, check whether the exact triggers and actions you need are supported and test retries, permissions and failure handling with non-production data.",
    "websiteUrl": "https://www.activepieces.com"
  },
  {
    "slug": "adobe-express",
    "description": "Adobe Express is a browser-based design and content-creation app for producing social graphics, presentations, flyers, short videos and branded assets. Templates and guided editing can help non-designers create campaign material without starting from a blank canvas. Adobe also integrates generative features into supported workflows, with access and usage governed by plan and region. Review export requirements, asset licensing and brand consistency before using generated or stock elements in commercial work.",
    "websiteUrl": "https://www.adobe.com/express"
  },
  {
    "slug": "canva",
    "description": "Canva is a collaborative visual-design workspace for presentations, social posts, documents, videos, whiteboards and brand assets. Its templates and shared editing make it useful for teams that need repeatable marketing and communication material. Canva's AI-assisted features sit alongside conventional layout and editing tools, but availability and usage can depend on the plan. Check licensing for stock and generated assets, confirm that brand controls fit your workflow, and review final designs for accuracy and accessibility.",
    "websiteUrl": "https://www.canva.com"
  },
  {
    "slug": "capcut",
    "description": "CapCut is a video-editing product for creating short-form and longer social content across supported desktop, web and mobile apps. Its editing timeline, templates, effects, captions and AI-assisted tools can speed up routine clips and repurposing. Feature availability, export options and cloud storage terms may differ by platform and subscription. Check music and media rights before publishing, review automatic captions against the original audio, and export a test project to confirm quality and watermark rules.",
    "websiteUrl": "https://www.capcut.com"
  },
  {
    "slug": "clickup",
    "description": "ClickUp combines tasks, projects, documents, goals and team reporting in one work-management environment. Teams can use it to coordinate owners, due dates, dependencies and recurring processes rather than maintaining separate trackers for every project. ClickUp Brain adds AI assistance to supported workspace tasks, while advanced capabilities depend on plan and settings. The tool works best when a team agrees on a clear structure and ownership model; confirm permissions, notification load and data governance before broad rollout.",
    "websiteUrl": "https://clickup.com"
  },
  {
    "slug": "copy-ai",
    "description": "Copy.ai is an AI-supported go-to-market and content-workflow platform aimed at teams working across sales, marketing and customer operations. It is positioned around repeatable workflows and process orchestration rather than only one-off text generation. Buyers should map a real process first, then verify which connectors, data sources, automation controls and usage limits are included in the selected plan. Review generated claims and customer-facing copy carefully, and keep approvals for external messages or changes to business records.",
    "websiteUrl": "https://www.copy.ai"
  },
  {
    "slug": "cursor-free",
    "description": "Cursor is an AI-assisted code editor built around working with a software project as a codebase, not just completing isolated lines. Developers can use editor suggestions, chat and agent-style workflows to understand files, draft changes and investigate errors. This listing represents the free access tier; available models and request allowances can change. Treat generated diffs as untrusted code, inspect every file changed, run tests and security checks, and compare the current account limits before planning regular team usage.",
    "websiteUrl": "https://cursor.com"
  },
  {
    "slug": "cursor-pro",
    "description": "Cursor Pro is a legacy plan label retained for this product listing, not a separate code editor. Cursor's paid individual offering adds higher allowances and broader access to supported models and agent workflows than its free tier, with current limits subject to the provider's pricing and model rules. Developers should check the live plan page before subscribing or comparing old plan names. Evaluate it on a real repository task and measure review time, correctness and total usage rather than suggestion volume.",
    "websiteUrl": "https://cursor.com"
  },
  {
    "slug": "deepseek",
    "description": "DeepSeek provides conversational AI models and developer-facing model access for tasks such as reasoning, coding, summarisation and general question answering. Its model lineup and API pricing can change, and open-weight releases have different deployment and licensing considerations from a hosted chat service. Users should distinguish the consumer product from API access and self-hosted models. Verify which model is active, check data-handling terms for the chosen service, and independently test factual answers and generated code before relying on them.",
    "websiteUrl": "https://www.deepseek.com"
  },
  {
    "slug": "descript",
    "description": "Descript is an audio and video editing environment that lets creators work with media through a transcript-oriented interface as well as a traditional timeline. It can support podcast editing, screen recordings, captions, clips and spoken-word cleanup. AI-assisted features may accelerate routine production, but they do not replace listening and visual quality checks. Review transcription accuracy, speaker labels, synthetic voice permissions and export settings before publishing, especially when editing interviews or material containing another person's likeness or voice.",
    "websiteUrl": "https://www.descript.com"
  },
  {
    "slug": "gemini",
    "description": "Google Gemini is Google's AI assistant for conversational help, research, writing, image-related tasks and supported multimodal workflows. Its capabilities can connect with Google services on eligible accounts, but integrations, model access, limits and data controls vary by plan, region and administrator settings. It is worth assessing when a user already works in Google's ecosystem. Check the exact account's feature availability and privacy settings, and verify cited information against primary sources before using it in important decisions.",
    "websiteUrl": "https://gemini.google.com"
  },
  {
    "slug": "grammarly",
    "description": "Grammarly helps people revise written communication for grammar, clarity, tone and style across supported apps and browsers. Its AI writing tools can assist with drafting or rewriting, while conventional suggestions focus on editing text a person has already written. Suitability depends on the type of writing, language support and workplace policy. Review every suggested change for meaning and voice, and avoid sending confidential or regulated material through integrations until the organisation has checked the applicable privacy and retention terms.",
    "websiteUrl": "https://www.grammarly.com"
  },
  {
    "slug": "grammarly-pro",
    "description": "Grammarly Pro is the paid plan listing for Grammarly's writing assistant. It is intended for users who need more extensive writing support and access to premium editing or AI features than the free experience provides. Exact allowances, integrations and feature names can change, so compare the provider's current plan table rather than relying on historic limits. It is most useful when writers regularly revise substantial work; human review remains important for factual accuracy, audience fit, tone and sensitive content.",
    "websiteUrl": "https://www.grammarly.com"
  },
  {
    "slug": "hugging-face",
    "description": "Hugging Face is a developer platform and community for discovering, sharing and working with machine-learning models, datasets and interactive demos. Its Hub helps teams inspect model cards, licences, datasets and example applications, while hosted inference and enterprise services provide additional ways to test or deploy models. It is not a single ready-made chatbot: users need to evaluate model quality, hardware, licensing and security for each use case. Read the model and dataset documentation before incorporating assets into a product.",
    "websiteUrl": "https://huggingface.co"
  },
  {
    "slug": "ifttt",
    "description": "IFTTT connects supported apps, online services and smart-home devices through simple trigger-and-action automations called Applets. It is suited to personal routines and straightforward cross-service tasks where one event should prompt another action. More complex business processes may require a platform with stronger branching, logging and data controls. Check that the exact service and action are currently supported, test how often the automation runs, and consider what happens when a connected account expires or an action fails.",
    "websiteUrl": "https://ifttt.com"
  },
  {
    "slug": "ideogram",
    "description": "Ideogram is an AI image-generation service used to create visual concepts, illustrations and marketing-style graphics from text prompts and image references. It is often evaluated for designs that include readable text, but results still need inspection and may require manual correction. Plans, generation credits, editing tools and privacy options can change. Before using an output commercially, check the provider's terms and the rights to any uploaded reference material, then review spelling, logos, trademarks and visual consistency.",
    "websiteUrl": "https://ideogram.ai"
  },
  {
    "slug": "jasper",
    "description": "Jasper is a marketing-focused AI platform for teams producing campaign content and managing repeatable brand workflows. Its value is less about generating a single paragraph and more about applying brand context, reusable processes and team review to marketing work. Buyers should confirm which brand, campaign, collaboration and governance features are included in the current plan. Treat generated claims as drafts, verify product and performance statements, and require editorial approval before publishing customer-facing or regulated material.",
    "websiteUrl": "https://www.jasper.ai"
  },
  {
    "slug": "lovable",
    "description": "Lovable is an AI-assisted application-building tool that turns natural-language requirements into editable web-app projects. It can help a founder or developer prototype interfaces and connect supported backend services without writing every component from scratch. Generated code and integrations still need technical review, especially for authentication, database permissions, secrets and payment flows. Confirm where the project is hosted, how code can be exported and what usage limits apply, then test the app with realistic failure cases before exposing real user data.",
    "websiteUrl": "https://lovable.dev"
  },
  {
    "slug": "make",
    "description": "Make is a visual automation platform where users build scenarios connecting apps, APIs and data transformations. Its workflow canvas supports routing and multi-step processes, making it useful when a task needs more control than a simple trigger-and-action rule. The platform's complexity can also make error handling and maintenance important. Check connector coverage, operation usage and plan limits, add safeguards against duplicate actions, and test retries and partial failures before allowing an automation to update production records.",
    "websiteUrl": "https://www.make.com"
  },
  {
    "slug": "make-pro",
    "description": "Make Pro is a plan-specific listing for Make's visual automation platform, not a separate product. It is intended for users who need capabilities or capacity beyond the provider's entry-level offering; exact limits and feature entitlements should be checked on the current plan page. Scenarios can connect apps, transform data and route tasks through several steps. Before upgrading, estimate monthly operations from a representative workflow and confirm that the plan covers the connectors, scheduling and error-handling features your process requires.",
    "websiteUrl": "https://www.make.com"
  },
  {
    "slug": "microsoft-copilot",
    "description": "Microsoft Copilot is Microsoft's AI assistant experience across supported web, Windows and Microsoft 365 surfaces. It can help with questions, writing and work tasks, with deeper access to organisational files and apps depending on the product licence, tenant configuration and permissions. The Copilot name covers more than one product, so compare the specific consumer or work offering rather than assuming every feature is included. Check administrator controls and data boundaries, and verify outputs before using them in business decisions.",
    "websiteUrl": "https://copilot.microsoft.com"
  },
  {
    "slug": "motion",
    "description": "Motion combines calendar scheduling, task planning and project coordination, with AI-assisted scheduling intended to place work around meetings and deadlines. It may suit individuals or teams who want tasks and time blocks managed in one system rather than maintaining separate calendars and to-do lists. The quality of its schedule depends on accurate task estimates, priorities and calendar access. Start with a small workflow, review proposed changes before sharing them with colleagues, and check supported calendar integrations and plan limits.",
    "websiteUrl": "https://www.usemotion.com"
  },
  {
    "slug": "notion",
    "description": "Notion is a connected workspace for notes, documents, wikis, projects and structured databases. Teams use it to organise internal knowledge and coordinate work through pages, templates and shared databases. Notion AI adds assisted writing, search and workflow features on supported plans, but answers depend on the quality and permissions of the underlying workspace content. Define clear page ownership, keep information current and verify AI answers against source pages. Check plan eligibility, credit requirements and data controls before using it for confidential work.",
    "websiteUrl": "https://www.notion.so"
  },
  {
    "slug": "ollama",
    "description": "Ollama is a tool for running supported language models locally on a computer or server, with command-line and API interfaces for connecting models to other software. It appeals to developers who want to experiment with local inference or keep model execution within infrastructure they control. Local operation does not automatically guarantee privacy or compliance: logs, connected apps and downloaded model licences still matter. Check hardware requirements, model terms and performance on your workload before adopting it for production use.",
    "websiteUrl": "https://ollama.com"
  },
  {
    "slug": "perplexity",
    "description": "Perplexity is an AI answer and research service built around web search and source-linked responses. It can help users explore a question, compare information and identify pages worth reading, with model and research options varying by plan. Citations are a starting point rather than a guarantee that every statement is supported. Open the original pages, check their publication dates and compare important claims with primary sources. Consider it for source discovery and quick research, not as a substitute for editorial fact-checking.",
    "websiteUrl": "https://www.perplexity.ai"
  },
  {
    "slug": "pixlr",
    "description": "Pixlr is a browser-based image-editing and design suite for quick photo adjustments, graphic creation and supported AI-assisted image tasks. It can be useful when users need to crop, retouch, remove backgrounds or prepare assets without installing a full desktop editor. Tools and usage allowances differ across products and plans. Test the export quality at the required dimensions, check whether advanced features consume credits, and confirm image licensing before using edited or generated assets in commercial campaigns.",
    "websiteUrl": "https://pixlr.com"
  },
  {
    "slug": "quillbot",
    "description": "QuillBot provides writing tools such as paraphrasing, grammar assistance, summarisation and other text transformations. It can help a writer explore alternative phrasing or shorten material, but it cannot establish whether the underlying facts are accurate or whether a rewrite preserves the author's intended meaning. Review the result line by line, cite the original source when appropriate and follow the rules of the institution or publisher. Check language support, word limits and premium feature eligibility before choosing a plan.",
    "websiteUrl": "https://quillbot.com"
  },
  {
    "slug": "reclaim-ai",
    "description": "Reclaim AI is a calendar and time-management assistant designed to schedule tasks, habits, focus time and meetings around existing commitments. It may help people protect time for important work and coordinate availability across a busy calendar. The quality of its suggestions depends on calendar data, priorities and realistic task durations. Start with non-critical events, review how automatic changes are communicated to colleagues and confirm supported calendar integrations, permissions and plan limits before relying on it for team scheduling.",
    "websiteUrl": "https://reclaim.ai"
  },
  {
    "slug": "remove-bg",
    "description": "Remove.bg is an image utility focused on automatically separating a foreground subject from its background. It can speed up product-photo preparation, profile images and design workflows where a transparent or replacement background is needed. Hair, translucent objects, shadows and complex edges still require manual inspection. Check output resolution, batch and API credit rules, and commercial terms for the selected plan. Keep the original image, compare the cutout at its final size and avoid using an automated result without checking important edges.",
    "websiteUrl": "https://www.remove.bg"
  },
  {
    "slug": "replit",
    "description": "Replit is a browser-based development environment with AI-assisted tools for creating, editing and deploying applications. It can help users prototype an idea, work with code in a shared workspace and test a project without setting up a local toolchain first. Generated code and deployment settings still need review. Before connecting real services, check secret management, database access, user authentication, costs and hosting limits. Use version control and test permissions carefully before exposing an app to external users.",
    "websiteUrl": "https://replit.com"
  },
  {
    "slug": "runway",
    "description": "Runway is a generative media platform focused on AI-assisted video and image creation and editing. Creators can evaluate it for visual concepts, short clips and production workflows that combine generated media with conventional editing. Models, export options, credit consumption and commercial terms vary and may change as products are updated. Inspect motion consistency, text and subject details frame by frame, keep source assets and prompts documented, and verify rights for uploaded references and any generated material before publication.",
    "websiteUrl": "https://runwayml.com"
  },
  {
    "slug": "surfer-seo",
    "description": "Surfer SEO is a content and search-optimisation platform that helps teams research topics, structure pages and review content against search-result patterns. Its recommendations can be useful as editorial prompts, but scores and term suggestions are not ranking guarantees or substitutes for expertise. Use the tool to identify missing reader questions, then write from reliable sources and original analysis. Check current plan limits, supported integrations and the intended market before using its metrics to set a content strategy.",
    "websiteUrl": "https://surferseo.com"
  },
  {
    "slug": "taskade",
    "description": "Taskade combines project planning, documents, team collaboration and AI-assisted workflows in a shared workspace. It is aimed at people who want tasks, notes and structured processes connected rather than scattered across separate apps. Its agent and automation capabilities should be assessed against a specific process, including available integrations and permission boundaries. Define an owner for each workspace, test the output of AI-assisted actions and check current plan limits before moving essential operational work into the platform.",
    "websiteUrl": "https://www.taskade.com"
  },
  {
    "slug": "trello",
    "description": "Trello is a visual work-management tool built around boards, lists and cards. Teams use it to track work stages, assign owners, set due dates and make project status visible without adopting a more complex project system. Automation and AI-related features depend on the current Atlassian product and plan. It is best for workflows that can be represented clearly on a board; check permissions, board visibility and integration limits before storing sensitive project details.",
    "websiteUrl": "https://trello.com"
  },
  {
    "slug": "workato",
    "description": "Workato is an enterprise integration and automation platform for connecting business systems and orchestrating cross-department workflows. It is aimed at organisations that need managed connectors, governance, monitoring and more formal control over business-critical automations. Implementation effort and pricing typically depend on the systems and scale involved, so buyers should involve technical and process owners early. Validate error recovery, access controls, audit logging and data residency requirements in a scoped proof of concept before production rollout.",
    "websiteUrl": "https://www.workato.com"
  },
  {
    "slug": "writesonic",
    "description": "Writesonic is an AI-supported SEO and marketing platform for researching topics, producing content and monitoring how brands appear across search and AI-answer experiences. Its features span content workflows and visibility analysis, so buyers should identify whether they need writing assistance, search optimisation or reporting before selecting a plan. Provider metrics are estimates and should be compared with first-party analytics and search-console data. Verify facts and citations in drafted content, and do not treat a platform score as a promise of ranking improvement.",
    "websiteUrl": "https://writesonic.com"
  },
  {
    "slug": "zapier-premium",
    "description": "Zapier Premium is a legacy plan label for Zapier's app-automation platform, not a separate automation product. Zapier connects supported services through triggers, actions and multi-step workflows, with plan allowances and premium-app access determining what can be run. The exact meaning of this older listing should be confirmed against current Zapier plans before purchase. For reliable business use, test authentication, task consumption, duplicate-event handling and error recovery, and keep human approval before consequential external actions.",
    "websiteUrl": "https://zapier.com"
  },
  {
    "slug": "n8n",
    "description": "n8n is a workflow-automation platform for connecting APIs and applications through visual nodes, with options for hosted use or self-hosting. It is often chosen by technical teams that need custom logic, data transformations and more control over where workflows run. AI nodes can form part of a wider process, but model outputs remain untrusted data. Review credentials, network access, execution logs and update responsibilities, and test failure handling before connecting production systems.",
    "websiteUrl": "https://n8n.io"
  },
  {
    "slug": "v0",
    "description": "v0 is an AI-assisted interface and application-building tool that turns natural-language prompts into editable front-end code and design iterations. It can help developers explore layouts and create a starting point for React and Next.js projects, but generated output still needs integration and accessibility review. Check the current plan and deployment workflow, inspect the code before merging and test responsive states, keyboard access and data handling. It is a prototyping accelerator, not a replacement for software engineering review.",
    "websiteUrl": "https://v0.dev"
  }
] as const
const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) })

function countWords(value: string): number {
  return value.trim().split(/\\s+/).filter(Boolean).length
}

async function main() {
  const slugs = updates.map((item) => item.slug)
  if (slugs.length !== 39 || new Set(slugs).size !== 39) throw new Error("The exact 39-tool update list is invalid.")
  for (const item of updates) {
    if (countWords(item.description) < 55) throw new Error("Description is too short: " + item.slug)
    if (!/^https:\/\//.test(item.websiteUrl)) throw new Error("Invalid official website URL: " + item.slug)
  }

  const existing = await prisma.tool.findMany({
    where: { slug: { in: slugs } },
    include: { category: { select: { name: true } }, review: { select: { id: true, summary: true } } },
    orderBy: { slug: "asc" },
  })
  if (existing.length !== 39) throw new Error("Expected 39 matching tool rows; found " + existing.length + ". No writes made.")
  const bySlug = new Map(existing.map((tool) => [tool.slug, tool]))
  const mismatches = updates.flatMap((item) => {
    const tool = bySlug.get(item.slug)
    if (!tool) return [{ slug: item.slug, reason: "missing" }]
    if (tool.websiteUrl.replace(/\\/$/, "") !== item.websiteUrl.replace(/\\/$/, "")) {
      return [{ slug: item.slug, reason: "official website mismatch", actual: tool.websiteUrl, expected: item.websiteUrl }]
    }
    return []
  })
  if (mismatches.length) throw new Error("Tool identity verification failed: " + JSON.stringify(mismatches))

  const changed = updates.filter((item) => bySlug.get(item.slug)!.description !== item.description)
  console.log(apply ? "APPROVED SHORT DESCRIPTION REFRESH" : "DRY RUN ONLY")
  console.log("Exact matching tools:", existing.length)
  console.log("Descriptions requiring update:", changed.length)
  console.log("Existing pricing, pricing dates, reviews, ratings, relationships and tool slugs will remain unchanged.")
  for (const item of updates) {
    const tool = bySlug.get(item.slug)!
    console.log(JSON.stringify({
      slug: item.slug,
      name: tool.name,
      descriptionWordsBefore: countWords(tool.description),
      descriptionWordsAfter: countWords(item.description),
      reviewExists: Boolean(tool.review),
      category: tool.category.name,
      action: tool.description === item.description ? "unchanged" : "update",
    }))
  }
  if (!apply || changed.length === 0) {
    console.log(apply ? "All descriptions already match. No write was needed." : "Dry run only. No database changes made.")
    return
  }

  const backupDirectory = resolve(process.cwd(), "backups")
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  const backupPath = resolve(backupDirectory, "nexora-39-short-tool-descriptions-before-refresh-" + timestamp + ".json")
  await mkdir(backupDirectory, { recursive: true })
  await writeFile(backupPath, JSON.stringify({
    createdAt: new Date().toISOString(),
    purpose: "Pre-update snapshot of all 39 short tool descriptions before editorial expansion.",
    tools: existing,
  }, null, 2) + "\\n", { encoding: "utf8", flag: "wx" })
  console.log("Pre-update backup saved:", backupPath)

  await prisma.$transaction(async (tx) => {
    for (const item of changed) {
      await tx.tool.update({ where: { slug: item.slug }, data: { description: item.description } })
    }
  }, { timeout: 60_000 })

  const verified = await prisma.tool.findMany({
    where: { slug: { in: slugs } },
    select: { slug: true, name: true, description: true, pricing: true, pricingSourceUrl: true, pricingCheckedAt: true, lastReviewedAt: true },
    orderBy: { slug: "asc" },
  })
  if (verified.length !== 39 || verified.some((tool) => {
    const proposed = updates.find((item) => item.slug === tool.slug)
    return !proposed || tool.description !== proposed.description || countWords(tool.description) < 55
  })) throw new Error("Post-update description verification failed.")

  await mkdir(outputDirectory, { recursive: true })
  const report = {
    generatedAt: new Date().toISOString(),
    mode: "APPLIED_AND_VERIFIED",
    matched: existing.length,
    updated: changed.length,
    descriptions: verified.map((tool) => ({
      slug: tool.slug,
      name: tool.name,
      words: countWords(tool.description),
      hasPricingSource: Boolean(tool.pricingSourceUrl),
      pricingCheckedAt: tool.pricingCheckedAt?.toISOString() ?? null,
      editorialLastReviewedAt: tool.lastReviewedAt?.toISOString() ?? null,
    })),
    backupPath,
    notes: [
      "Only tool descriptions were updated.",
      "Pricing, pricingCheckedAt, lastReviewedAt, pros, cons, features, reviews, ratings and related records were not changed.",
      "No claim of hands-on product testing or provider endorsement was added.",
    ],
  }
  await writeFile(resolve(outputDirectory, "short-tool-descriptions-refresh.json"), JSON.stringify(report, null, 2) + "\\n", { encoding: "utf8", flag: "w" })
  console.log(JSON.stringify(report, null, 2))
}

main()
  .catch((error: unknown) => {
    console.error("Short tool description refresh failed:", error)
    process.exitCode = 1
  })
  .finally(async () => { await prisma.$disconnect() })
