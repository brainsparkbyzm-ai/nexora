import "dotenv/config"
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

const connectionString = process.env.DATABASE_URL
const expectedHost = process.env.EXPECTED_DATABASE_HOST ??
  "ep-soft-night-axzqf4t8-pooler.c-4.us-east-2.aws.neon.tech"
const apply = process.argv.includes("--apply")
const confirmed = process.env.NEXORA_TEN_GUIDE_SOURCE_REFRESH_CONFIRM === "YES"
const checkedAt = new Date("2026-12-21T00:00:00.000Z")
const marker = "<!-- NEXORA-EDITORIAL-SOURCES-2026-12-21 -->"
const outputDirectory = resolve(process.argv.find((arg) => arg.startsWith("--outdir="))?.split("=")[1] ?? "reports")

if (!connectionString) throw new Error("DATABASE_URL is missing. No database operation was attempted.")
const actualHost = new URL(connectionString).hostname.toLowerCase()
if (actualHost !== expectedHost.toLowerCase()) {
  throw new Error("Unexpected database host. No database operation was attempted.")
}
if (apply && !confirmed) {
  throw new Error("Refusing to write. Set NEXORA_TEN_GUIDE_SOURCE_REFRESH_CONFIRM=YES and pass --apply.")
}

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) })

type Source = { title: string; url: string; relevance: string }
type Guide = {
  slug: string
  seoTitle: string
  seoDescription: string
  editorialNote: string
  sources: Source[]
}

const guides: Guide[] = [
  {
    slug: "ai-side-hustle-guide-2026",
    seoTitle: "AI Side Hustles in 2026: 7 Service Ideas | NEXORA",
    seoDescription: "Explore seven AI-assisted service ideas, the skills and tools they require, practical client safeguards and a realistic way to test demand.",
    editorialNote: "The prices and income ranges mentioned in this guide are illustrative examples for thinking through an offer. They are not a survey of market rates, verified average earnings or a promise of revenue. Actual results depend on client demand, scope, skill, revisions, expenses and time spent finding customers. Treat any AI-generated deliverable as a draft that needs human fact-checking and editing. Where you recommend a product through an affiliate relationship, disclose that connection clearly beside the recommendation.",
    sources: [
      { title: "Zapier plans and pricing", url: "https://zapier.com/pricing", relevance: "Provider pricing and plan limits for workflow automation examples." },
      { title: "Make plans and pricing", url: "https://www.make.com/en/pricing", relevance: "Provider pricing and operation-based plan allowances for automation services." },
      { title: "FTC Endorsement Guides: What People Are Asking", url: "https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking", relevance: "Disclosure of commissions and other material connections when recommending products." },
    ],
  },
  {
    slug: "best-ai-image-generators-2026",
    seoTitle: "5 Best AI Image Generators in 2026 | NEXORA",
    seoDescription: "Compare Midjourney, Adobe Firefly, ChatGPT Images, Ideogram and Stable Diffusion by use case, licensing considerations and workflow fit.",
    editorialNote: "The category labels in this article are editorial recommendations, not results of a controlled image-quality benchmark. Results vary with model version, prompt, settings, editing and plan. Commercial-use rights are provider- and feature-specific: check the applicable terms, beta status, uploaded-reference rights and local law before using an output in client work.",
    sources: [
      { title: "Midjourney plan comparison", url: "https://docs.midjourney.com/hc/en-us/articles/27870484040333-Comparing-Midjourney-Plans", relevance: "Official plan features, privacy options and generation allowances." },
      { title: "Adobe Firefly generative credits and commercial use FAQ", url: "https://helpx.adobe.com/creative-cloud/apps/generative-ai/generative-credits-faq.html", relevance: "Adobe's own explanation of Firefly commercial use, beta features and credit rules." },
      { title: "Ideogram plans and credits", url: "https://docs.ideogram.ai/plans-and-billing/available-plans", relevance: "Official subscription, credit and billing terms." },
      { title: "Stability AI licence", url: "https://stability.ai/license", relevance: "Current licence terms for Stability AI models, including revenue thresholds and commercial use." },
      { title: "OpenAI Terms of Use", url: "https://openai.com/policies/terms-of-use/", relevance: "Ownership, rights and accuracy responsibilities for ChatGPT and DALL·E outputs." },
    ],
  },
  {
    slug: "future-of-work-ai-2026",
    seoTitle: "AI and the Future of Work in 2026 | NEXORA",
    seoDescription: "A practical view of how AI is changing work tasks, skills and workflows, with context from the ILO and World Economic Forum.",
    editorialNote: "Forecasts describe possible or expected changes, not guaranteed outcomes for every occupation or country. Occupational exposure to generative AI is not the same thing as a job being automated: outcomes depend on task mix, organisational choices, adoption, regulation and worker skills.",
    sources: [
      { title: "World Economic Forum: The Future of Jobs Report 2025", url: "https://www.weforum.org/publications/the-future-of-jobs-report-2025", relevance: "Employer expectations on labour-market change, technology and skills through 2030." },
      { title: "ILO: Generative AI and Jobs — A Refined Global Index of Occupational Exposure", url: "https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure", relevance: "Task-level methodology for assessing occupational exposure to generative AI." },
    ],
  },
  {
    slug: "ai-skills-every-professional-needs-2026",
    seoTitle: "AI Skills Every Professional Needs in 2026 | NEXORA",
    seoDescription: "Build practical AI skills in prompting, output evaluation, workflow integration, tool selection and responsible use.",
    editorialNote: "The skills below are practical recommendations, not a formal certification framework or a claim that every role requires the same level of AI expertise. Evaluate outputs for accuracy and risk in the context of the task, and use human approval for consequential decisions.",
    sources: [
      { title: "World Economic Forum: The Future of Jobs Report 2025", url: "https://www.weforum.org/publications/the-future-of-jobs-report-2025", relevance: "Employer outlook on growing and declining skills, including technology-related capabilities." },
      { title: "OpenAI: Prompt engineering best practices for ChatGPT", url: "https://help.openai.com/en/articles/10032626-prompt-engineering-best-practices-for-chatgpt", relevance: "Practical guidance on clear instructions, context and iterative refinement." },
      { title: "NIST AI Risk Management Framework", url: "https://www.nist.gov/itl/ai-risk-management-framework", relevance: "A voluntary framework for trustworthiness, evaluation and managing AI risks." },
    ],
  },
  {
    slug: "ai-research-tools-comparison",
    seoTitle: "Best AI Research Tools 2026: Perplexity vs ChatGPT | NEXORA",
    seoDescription: "Compare Perplexity, ChatGPT Deep Research, Claude Research and You.com by source handling, research workflow and verification needs.",
    editorialNote: "This is a feature-and-workflow comparison, not an independent accuracy benchmark. Tool access, connected sources and usage limits change by plan and account. A citation is a starting point for verification, not proof that a generated summary is correct.",
    sources: [
      { title: "Perplexity: What is Pro Search?", url: "https://www.perplexity.ai/help-center/en/articles/10352903-what-is-pro-search", relevance: "How Perplexity searches, synthesises and cites sources, plus plan-dependent limits." },
      { title: "OpenAI: Deep research in ChatGPT", url: "https://help.openai.com/en/articles/10500283-deep-research-in-chatgpt", relevance: "How Deep Research uses selected sources and produces a report with citations." },
      { title: "Anthropic: Use Research on Claude", url: "https://support.claude.com/en/articles/11088861-use-research-on-claude", relevance: "How Claude Research explores multiple searches and connected sources." },
      { title: "You.com: Research API overview", url: "https://you.com/docs/guides/research", relevance: "How You.com's research product reads and synthesises sources into cited answers." },
    ],
  },
  {
    slug: "how-to-write-better-ai-prompts",
    seoTitle: "How to Write Better AI Prompts: Practical Guide | NEXORA",
    seoDescription: "Improve AI writing prompts with clear tasks, audience context, examples, constraints and iterative review.",
    editorialNote: "Prompting techniques are model- and task-dependent. A prompt that works well for one model or writing task may not transfer unchanged to another. Test important prompts against representative examples and review outputs before using them.",
    sources: [
      { title: "OpenAI: Prompt engineering best practices for ChatGPT", url: "https://help.openai.com/en/articles/10032626-prompt-engineering-best-practices-for-chatgpt", relevance: "Official recommendations on clarity, context, tone and iterative refinement." },
      { title: "Anthropic: Prompting best practices", url: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices", relevance: "Model-specific guidance on clear instructions, examples, structure and evaluation." },
      { title: "OpenAI API: Prompt engineering", url: "https://developers.openai.com/api/docs/guides/prompt-engineering", relevance: "Testing and maintaining prompts as application components." },
    ],
  },
  {
    slug: "will-ai-replace-my-job",
    seoTitle: "Will AI Replace My Job? Evidence and Task Exposure | NEXORA",
    seoDescription: "Understand which work tasks are exposed to generative AI, why exposure is not the same as job loss and how to prepare.",
    editorialNote: "An occupation's exposure to AI is not a prediction that the whole job will disappear. The ILO assessment is task-based and describes degrees of potential exposure; outcomes depend on how work is redesigned, the mix of tasks, adoption and local labour-market conditions.",
    sources: [
      { title: "ILO: Generative AI and Jobs — A Refined Global Index of Occupational Exposure", url: "https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure", relevance: "Task-based methodology for assessing exposure rather than assuming whole occupations are automated." },
      { title: "World Economic Forum: The Future of Jobs Report 2025", url: "https://www.weforum.org/publications/the-future-of-jobs-report-2025", relevance: "Employer expectations for job creation, displacement and skills through 2030." },
    ],
  },
  {
    slug: "automate-content-creation-with-ai",
    seoTitle: "How to Automate Content Creation With AI | NEXORA",
    seoDescription: "Design an AI-assisted content workflow with human research, fact-checking, editorial review and quality control.",
    editorialNote: "Automation should support research and drafting, not replace original reporting or human review. Google's guidance distinguishes helpful AI-assisted work from scaled production of unoriginal pages intended primarily to manipulate search rankings. Every factual claim, source and title should be checked before publication.",
    sources: [
      { title: "Google Search Central: Guidance on generative AI content", url: "https://developers.google.com/search/docs/fundamentals/using-gen-ai-content", relevance: "Google's guidance on accuracy, originality, quality and human review for AI-assisted content." },
      { title: "Google Search Central: Creating helpful, reliable, people-first content", url: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content", relevance: "Self-assessment questions for original, complete and useful content." },
      { title: "Google Search Central: Spam policies", url: "https://developers.google.com/search/docs/essentials/spam-policies", relevance: "Definition and examples of scaled content abuse." },
    ],
  },
  {
    slug: "ai-writing-for-business-guide",
    seoTitle: "AI Writing for Business: A Practical Guide | NEXORA",
    seoDescription: "Use AI for business emails, meeting summaries, reports and proposals while protecting confidential data and checking outputs.",
    editorialNote: "The organisation's approved tools, data controls and retention settings matter as much as writing quality. Do not assume consumer and business plans have identical privacy terms. Review the applicable provider terms and internal policy before entering customer, employee or confidential business information.",
    sources: [
      { title: "OpenAI: Business data privacy, security and compliance", url: "https://openai.com/business-data/", relevance: "OpenAI's stated business-data and training defaults for eligible business products and API." },
      { title: "OpenAI Terms of Use", url: "https://openai.com/policies/terms-of-use/", relevance: "User responsibilities, rights and the need to evaluate AI output for accuracy." },
      { title: "NIST: Generative AI Profile for the AI Risk Management Framework", url: "https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence", relevance: "Risk-management practices for generative AI systems and their use." },
    ],
  },
  {
    slug: "ai-productivity-habits-guide",
    seoTitle: "AI Productivity Habits: A Practical 30-Day Framework | NEXORA",
    seoDescription: "Build lasting AI productivity routines for research, meetings and automation with clear goals and human review.",
    editorialNote: "The 30-day sequence is an editorial planning framework, not a clinical or controlled productivity intervention. Track whether a workflow actually reduces effort or improves quality in your own role; adding AI to an overloaded process can simply accelerate the overload.",
    sources: [
      { title: "Microsoft Work Trend Index 2026: Agents, human agency and opportunity", url: "https://www.microsoft.com/en-us/worklab/work-trend-index/agents-human-agency-and-the-opportunity-for-every-organization", relevance: "Microsoft's 2026 report on AI adoption, human agency and organisational work redesign; vendor-sponsored research rather than an independent productivity trial." },
      { title: "Microsoft Work Trend Index: Breaking down the infinite workday", url: "https://www.microsoft.com/en-us/worklab/work-trend-index/breaking-down-infinite-workday", relevance: "Research and recommendations on meeting, message and attention overload." },
      { title: "NIST AI Risk Management Framework", url: "https://www.nist.gov/itl/ai-risk-management-framework", relevance: "A framework for evaluating and managing risk when integrating AI into workflows." },
    ],
  },
]

function escapeHtml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
}

function countWords(content: string): number {
  const text = content
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim()
  return text.match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g)?.length ?? 0
}

function buildSourcesHtml(guide: Guide): string {
  const items = guide.sources.map((source) =>
    `<li><a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title)}</a> — ${escapeHtml(source.relevance)}</li>`,
  ).join("")
  return [
    marker,
    "<h2>Official sources and further reading</h2>",
    "<ul>",
    items,
    "</ul>",
    `<p><strong>Editorial note:</strong> ${escapeHtml(guide.editorialNote)}</p>`,
  ].join("\n")
}

async function main() {
  const slugs = guides.map((guide) => guide.slug)
  if (new Set(slugs).size !== guides.length) throw new Error("Duplicate guide targets.")

  const existing = await prisma.article.findMany({
    where: { slug: { in: slugs } },
    select: {
      id: true, slug: true, title: true, excerpt: true, content: true, status: true,
      seoTitle: true, seoDescription: true, canonicalUrl: true, schemaType: true,
      publishedAt: true, createdAt: true, updatedAt: true, categoryId: true,
      authorId: true, featured: true, trending: true,
    },
    orderBy: { slug: "asc" },
  })
  if (existing.length !== guides.length) {
    throw new Error("Expected exactly " + guides.length + " article records; found " + existing.length + ". No writes made.")
  }
  if (existing.some((article) => article.status !== "PUBLISHED")) {
    throw new Error("All targets must be published; no writes made.")
  }

  const bySlug = new Map(existing.map((article) => [article.slug, article]))
  const preview = guides.map((guide) => {
    const current = bySlug.get(guide.slug)
    if (!current) throw new Error("Missing exact article slug " + guide.slug)
    const alreadyApplied = current.content.includes(marker)
    return {
      slug: guide.slug,
      title: current.title,
      oldWordCount: countWords(current.content),
      newWordCount: alreadyApplied ? countWords(current.content) : countWords(current.content + buildSourcesHtml(guide)),
      oldSeoTitle: current.seoTitle,
      newSeoTitle: guide.seoTitle,
      seoTitleChanged: current.seoTitle !== guide.seoTitle,
      seoDescriptionChanged: current.seoDescription !== guide.seoDescription,
      sourceCount: guide.sources.length,
      alreadyApplied,
      changes: !alreadyApplied || current.seoTitle !== guide.seoTitle || current.seoDescription !== guide.seoDescription,
    }
  })

  console.log(apply ? "APPROVED TEN-GUIDE SOURCE UPDATE" : "DRY RUN ONLY")
  console.log("Exact published records matched:", existing.length)
  console.log("Records requiring change:", preview.filter((item) => item.changes).length)
  for (const item of preview) console.log(JSON.stringify(item))
  if (!apply) {
    console.log("No database changes made.")
    return
  }

  const changed = guides.filter((guide) => {
    const current = bySlug.get(guide.slug)!
    return !current.content.includes(marker) ||
      current.seoTitle !== guide.seoTitle ||
      current.seoDescription !== guide.seoDescription
  })
  if (!changed.length) {
    console.log("All ten guides already have the source update and SEO metadata. No write needed.")
    return
  }

  const backupDirectory = resolve(process.cwd(), "backups")
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  const backupPath = resolve(backupDirectory, "nexora-ten-guides-before-source-refresh-" + timestamp + ".json")
  await mkdir(backupDirectory, { recursive: true })
  await writeFile(backupPath, JSON.stringify({
    createdAt: new Date().toISOString(),
    purpose: "Pre-update snapshot of ten published borderline guides, including full article content and SEO metadata.",
    records: changed.map((guide) => bySlug.get(guide.slug)),
  }, null, 2) + "\n", { encoding: "utf8", flag: "wx" })
  console.log("Pre-update backup saved:", backupPath)

  await prisma.$transaction(async (tx) => {
    for (const guide of changed) {
      const current = bySlug.get(guide.slug)!
      const content = current.content.includes(marker)
        ? current.content
        : current.content + "\n\n" + buildSourcesHtml(guide)
      await tx.revision.create({
        data: {
          articleId: current.id,
          title: current.title,
          excerpt: current.excerpt,
          content: current.content,
          editedBy: "NEXORA editorial source refresh December 21 2026",
        },
      })
      await tx.article.update({
        where: { id: current.id },
        data: {
          content,
          seoTitle: guide.seoTitle,
          seoDescription: guide.seoDescription,
        },
      })
    }
  }, { timeout: 90_000 })

  const verified = await prisma.article.findMany({
    where: { slug: { in: slugs } },
    select: { slug: true, status: true, content: true, seoTitle: true, seoDescription: true, updatedAt: true },
    orderBy: { slug: "asc" },
  })
  if (verified.length !== guides.length ||
      verified.some((article) => {
        const guide = guides.find((item) => item.slug === article.slug)!
        return article.status !== "PUBLISHED" ||
          !article.content.includes(marker) ||
          guide.sources.some((source) => !article.content.includes(source.url)) ||
          article.seoTitle !== guide.seoTitle ||
          article.seoDescription !== guide.seoDescription
      })) {
    throw new Error("Post-update verification failed for one or more ten-guide records.")
  }

  const report = {
    generatedAt: new Date().toISOString(),
    sourceCheckedAt: checkedAt.toISOString(),
    mode: "APPLIED_AND_VERIFIED",
    updatedGuides: verified.map((article) => {
      const guide = guides.find((item) => item.slug === article.slug)!
      return {
        slug: article.slug,
        seoTitle: article.seoTitle,
        seoDescription: article.seoDescription,
        sourceCount: guide.sources.length,
        wordCount: countWords(article.content),
        updatedAt: article.updatedAt.toISOString(),
        sourceUrls: guide.sources.map((source) => source.url),
      }
    }),
    backupPath,
    notes: [
      "Ten existing published article bodies were retained and supplemented with relevant official sources.",
      "The side-hustle guide now explicitly labels example prices and income figures as illustrative, not verified earnings or guarantees.",
      "The image-generator guide clarifies that commercial use depends on provider, plan, feature, beta status and local law; the category labels are not a controlled benchmark.",
      "The future-of-work and job-impact guides distinguish task exposure from guaranteed job displacement.",
      "The productivity framework is labelled an editorial plan, not a controlled productivity trial.",
      "SEO titles and descriptions were set for all ten targets; original titles, excerpts, slugs, authors and publication dates were preserved.",
      "A Revision row was created before each content change; no pages were deleted, unpublished or noindexed by this script.",
    ],
  }

  await mkdir(outputDirectory, { recursive: true })
  await writeFile(resolve(outputDirectory, "ten-guides-source-refresh.json"), JSON.stringify(report, null, 2) + "\n", { encoding: "utf8", flag: "w" })
  console.log(JSON.stringify(report, null, 2))
}

main()
  .catch((error: unknown) => {
    console.error("Ten-guide source refresh failed:", error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
