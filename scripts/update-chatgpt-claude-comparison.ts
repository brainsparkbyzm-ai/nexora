/**
 * Reversible, single-article refresh for the ChatGPT vs Claude guide.
 * Run: node --env-file=.env --import tsx scripts/update-chatgpt-claude-comparison.ts
 * Creates a JSON backup and a Revision before changing the one exact slug.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error("DATABASE_URL is not configured.")
const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) })
const slug = "chatgpt-vs-claude-2026"
const title = "ChatGPT vs Claude in 2026: Which Fits Your Work?"
const excerpt = "A source-led comparison of ChatGPT and Claude for writing, research, coding, long documents and everyday work. We explain plan differences, trade-offs, privacy checks and how to choose without relying on outdated model names."
const seoTitle = "ChatGPT vs Claude 2026: Which Should You Choose?"
const seoDescription = "Compare ChatGPT and Claude in 2026 across writing, coding, research, long documents, plans and privacy. A practical, source-led guide."
const content = "<p><strong>Updated November 28, 2026.</strong> ChatGPT and Claude change frequently: models, usage limits, tools and subscription features can vary by plan and region. This guide compares the products at the plan and workflow level rather than treating a model name or context-window figure as permanent.</p>\n<h2>The short answer</h2>\n<p>Choose <strong>ChatGPT</strong> if you want a broad general-purpose assistant with a large set of integrated capabilities for research, files, voice, image creation, coding and connected workflows. Choose <strong>Claude</strong> if your work benefits from its writing and analysis style, long-document workflows, Claude Code, Projects and its growing set of work tools. Both are capable assistants; the better choice depends on your tasks, usage limits and preferred workflow.</p>\n<h2>How we compared them</h2>\n<p><strong>Editorial method:</strong> This is a source-led comparison of publicly documented product and plan features, not a claim that NEXORA independently benchmarked the products or completed months of hands-on testing. We reviewed the vendors' current plan information and product documentation on November 28, 2026. Feature availability, usage limits and prices can change; check the official pages before subscribing.</p>\n<p>NEXORA may earn a commission if a reader subscribes through qualifying affiliate links on the site. This does not buy a ranking or determine the editorial conclusion. See our <a href=\"/affiliate-disclosure\">Affiliate Disclosure</a> for details. No vendor sponsored this comparison.</p>\n<h2>ChatGPT: breadth and an integrated toolkit</h2>\n<p>ChatGPT is a general-purpose assistant with capabilities that can include advanced reasoning, file and data analysis, image creation, voice, web search, projects, custom GPTs and coding tools. The exact model choices and limits depend on the plan. Its main advantage is breadth: many different tasks can be handled in one interface, which can reduce the need to switch between specialist apps.</p>\n<h3>Where ChatGPT can be a strong fit</h3>\n<ul>\n<li>Moving between writing, research, data analysis, coding and multimodal tasks in one workspace.</li>\n<li>Using voice, image and file workflows as part of everyday work.</li>\n<li>Building repeatable assistants with custom GPTs or connecting tools where available.</li>\n<li>Teams and individuals who already use the wider OpenAI ecosystem.</li>\n</ul>\n<h3>Trade-offs to consider</h3>\n<p>Feature breadth can make the interface feel busy, and access to advanced models or tools is subject to plan limits and availability. A strong answer still needs verification: generated citations, calculations and code should be checked before they are used in consequential work.</p>\n<h2>Claude: focused writing, analysis and work workflows</h2>\n<p>Claude offers a conversational assistant with web search, file creation and code execution, Projects, Research and developer-focused tools such as Claude Code on eligible plans. Anthropic's current plan page describes context windows of up to 1 million tokens depending on model and plan; this is not a guarantee that every model, account or task receives the same limit.</p>\n<h3>Where Claude can be a strong fit</h3>\n<ul>\n<li>Drafting and revising long-form material where tone and structure matter.</li>\n<li>Reviewing lengthy documents, with the available context depending on the selected model and plan.</li>\n<li>Working in code repositories with Claude Code on eligible plans.</li>\n<li>Organising ongoing work with Projects and using Research or connected tools where available.</li>\n</ul>\n<h3>Trade-offs to consider</h3>\n<p>Claude's usage limits vary with model choice, message length and file size. Some capabilities are plan-gated, and users who need a broad set of image, voice or custom-assistant workflows may prefer ChatGPT's wider product surface. As with any AI assistant, verify important outputs and review how sensitive information is handled.</p>\n<h2>Side-by-side comparison</h2>\n<table>\n<thead><tr><th>Decision factor</th><th>ChatGPT</th><th>Claude</th></tr></thead>\n<tbody>\n<tr><td>Overall approach</td><td>Broad, multi-purpose assistant and tool ecosystem</td><td>Assistant with strong document, writing, research and coding workflows</td></tr>\n<tr><td>Writing</td><td>Flexible drafting, editing and custom workflows</td><td>Often a good fit for careful long-form drafting and revision</td></tr>\n<tr><td>Research</td><td>Web search and deeper research tools on eligible plans</td><td>Web search and Research features on eligible plans</td></tr>\n<tr><td>Coding</td><td>Coding assistance and Codex access depending on plan</td><td>Claude Code on eligible plans, plus code analysis and generation</td></tr>\n<tr><td>Files and long context</td><td>File analysis and context limits vary by model and plan</td><td>File workflows and context up to 1M tokens for some models/plans</td></tr>\n<tr><td>Multimodal workflows</td><td>Voice, image and file capabilities, subject to plan limits</td><td>File, voice and image understanding capabilities vary by surface and plan</td></tr>\n<tr><td>Best reason to choose</td><td>One broad assistant for many kinds of work</td><td>Document-heavy work, writing preferences and Claude Code workflows</td></tr>\n</tbody>\n</table>\n<h2>Pricing and plans: compare the live limits, not just the headline price</h2>\n<p>Both companies offer free access and paid individual plans, with higher tiers for heavier use. Anthropic lists Claude Pro at US$20 per month when billed monthly, or US$200 billed annually (equivalent to about US$17 per month before tax). ChatGPT's plan and regional pricing should be checked on its live pricing page. The plan names, included models, usage allowances and feature access can change, and taxes or regional billing may affect the amount charged.</p>\n<p>Before paying, compare the limits that matter to your workload: how many messages or research runs you expect, file sizes, coding usage, model access, collaboration features and whether the features you need are included in your country. A low monthly price is poor value if you repeatedly hit usage limits.</p>\n<h2>Privacy and reliability checks</h2>\n<ul>\n<li><strong>Review data controls:</strong> Check each provider's current data-use, retention and training settings before sharing confidential material.</li>\n<li><strong>Use least-sensitive inputs:</strong> Remove customer identifiers, secrets and regulated data unless your organisation has approved the workflow.</li>\n<li><strong>Verify important outputs:</strong> Check citations, figures, legal or medical claims, code and business recommendations against primary sources.</li>\n<li><strong>Check plan terms:</strong> Consumer, business and API plans can have different privacy, administration and retention controls.</li>\n</ul>\n<h2>Which one should you choose?</h2>\n<h3>Choose ChatGPT if</h3>\n<p>You want one flexible assistant for a wide mix of tasks, value its integrated voice, image, research and coding capabilities, or already rely on the OpenAI ecosystem. Start with the free tier and upgrade only if the additional limits and tools solve a recurring need.</p>\n<h3>Choose Claude if</h3>\n<p>Your daily work is centred on writing, document analysis, coding with Claude Code or organising longer projects, and you prefer its response style. Test your actual documents and tasks against the free plan before committing to Pro.</p>\n<h3>Consider using both if</h3>\n<p>You have distinct workflows where each tool adds value and the combined subscription cost is justified. Avoid paying for two services that perform the same tasks for you.</p>\n<h2>Frequently asked questions</h2>\n<h3>Is Claude better than ChatGPT for long documents?</h3>\n<p>Claude offers context windows up to 1 million tokens for some models and plans, but actual limits vary. ChatGPT also supports file analysis and large context on eligible models. Test with the size and type of documents you actually use rather than relying on one headline number.</p>\n<h3>Are ChatGPT and Claude the same price?</h3>\n<p>Claude Pro is listed at US$20 per month when billed monthly, with an annual discount. ChatGPT pricing varies by plan and region. Check both official pricing pages for the current price and included limits.</p>\n<h3>Can I use both for free?</h3>\n<p>Both offer free access with usage limits. The available models, tools and limits can change, so check each product's plan page.</p>\n<h3>Should I trust either assistant without checking its answers?</h3>\n<p>No. Both can make mistakes or omit context. Verify important claims using primary sources and test generated code before using it in production.</p>\n<h2>Official sources</h2>\n<ul>\n<li><a href=\"https://chatgpt.com/pricing/\" rel=\"nofollow\">ChatGPT plans and pricing</a></li>\n<li><a href=\"https://claude.com/pricing\" rel=\"nofollow\">Claude plans and pricing</a></li>\n<li><a href=\"https://help.openai.com/\" rel=\"nofollow\">OpenAI Help Center</a></li>\n<li><a href=\"https://support.anthropic.com/\" rel=\"nofollow\">Anthropic Help Center</a></li>\n</ul>"
const backupPath = resolve(process.cwd(), "chatgpt-vs-claude-backup-2026-11-28.json")

async function main() {
  try {
    const row = await prisma.article.findUnique({
      where: { slug },
      select: { id: true, slug: true, title: true, excerpt: true, content: true, seoTitle: true, seoDescription: true, canonicalUrl: true, status: true, publishedAt: true, updatedAt: true, category: { select: { slug: true } } },
    })
    if (!row || row.status !== "PUBLISHED" || row.category.slug !== "ai-assistants") {
      throw new Error("Exact published target article was not found in the expected category. No changes made.")
    }
    const alreadyUpdated = row.title === title && row.excerpt === excerpt && row.content === content && row.seoTitle === seoTitle && row.seoDescription === seoDescription
    if (alreadyUpdated) {
      console.log("Article is already updated and verified. Existing backup, if present, is kept.")
      return
    }
    if (existsSync(backupPath)) {
      const backup = JSON.parse(readFileSync(backupPath, "utf8"))
      if (backup.slug !== slug || !backup.original || !backup.original.content || backup.original.slug !== slug) {
        throw new Error("Existing backup is invalid or belongs to another article. No changes made.")
      }
      const matchesOriginal = row.title === backup.original.title && row.content === backup.original.content
      if (!matchesOriginal) throw new Error("Current article differs from the saved original and updated version. Stop and inspect; no changes made.")
      console.log("Existing backup validated and kept unchanged.")
    } else {
      const backup = {
        createdAt: new Date().toISOString(),
        note: "Original article fields before the targeted ChatGPT vs Claude editorial refresh.",
        slug,
        original: { ...row, category: undefined },
      }
      writeFileSync(backupPath, JSON.stringify(backup, null, 2) + "\n", { encoding: "utf8", flag: "wx" })
      console.log("Original article backup created: " + backupPath)
    }
    await prisma.$transaction(async (tx) => {
      await tx.revision.create({
        data: { articleId: row.id, title: row.title, excerpt: row.excerpt, content: row.content, editedBy: "NEXORA editorial refresh 2026-11-28" },
      })
      await tx.article.update({
        where: { id: row.id },
        data: { title, excerpt, content, seoTitle, seoDescription },
      })
    }, { maxWait: 10000, timeout: 20000 })
    const verify = await prisma.article.findUnique({ where: { slug }, select: { title: true, excerpt: true, content: true, seoTitle: true, seoDescription: true, status: true } })
    if (!verify || verify.title !== title || verify.content !== content || verify.status !== "PUBLISHED") {
      throw new Error("Post-update verification failed. Keep the backup and inspect the database.")
    }
    console.log("Successfully updated and verified chatgpt-vs-claude-2026.")
    console.log("Created a Revision; status, slug, category, tags, tools and publish date were preserved.")
    console.log("Backup kept at: " + backupPath)
  } finally {
    await prisma.$disconnect()
  }
}
main().catch((error) => { console.error("Safe article update stopped:", error); process.exitCode = 1 })
