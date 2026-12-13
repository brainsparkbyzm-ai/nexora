import "dotenv/config"

import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"

import { prisma } from "../src/lib/prisma"

const ARTICLE_SLUG = "10-ai-workflows-that-can-save-you-hours-every-week"
const EXPECTED_TITLE = "10 AI Workflows That Can Save You Hours Every Week"
const EXPECTED_DATABASE_HOST =
  process.env.EXPECTED_DATABASE_HOST ??
  "ep-soft-night-axzqf4t8-pooler.c-4.us-east-2.aws.neon.tech"

const excerpt =
  "Practical, repeatable AI workflows for email, meetings, research, content, planning and everyday operations—with prompts and checks to keep results reliable."

const seoTitle = "10 AI Workflows to Save Time Every Week | NEXORA"
const seoDescription =
  "Explore 10 practical AI workflows for email, meetings, research, content, planning and operations, with setup steps, prompts and quality checks."

const contentHtml = String.raw`
<p>AI is most useful at work when it helps complete a repeatable process—not when it adds another place to copy and paste information. A good workflow starts with a clear input, produces a useful output, and includes a person who checks the result before it is used.</p>

<p>This guide walks through 10 practical AI workflows for common digital work: email, meetings, research, content, weekly planning, customer support, spreadsheets, documents, project reporting and knowledge management. Each one includes a setup method, a prompt you can adapt, and a quality check. You do not need to adopt all ten. Start with the task you repeat most often and measure whether the complete process becomes easier.</p>

<h2>Before You Automate: Choose a Repeatable Task</h2>
<p>Look for work that happens regularly, follows a recognizable pattern and has an output you can review. Avoid automating a process just because it is possible. First write down the current steps, the information required, the expected result and the decisions that must remain with a person.</p>
<ul>
<li><strong>Define the input:</strong> What message, document, meeting note or dataset starts the task?</li>
<li><strong>Define the output:</strong> What should be produced, and in what format?</li>
<li><strong>Set boundaries:</strong> Which sources may the AI use, and what must it never assume?</li>
<li><strong>Keep a review step:</strong> Who checks accuracy, permissions and important decisions?</li>
</ul>
<p>Use the following workflows as starting patterns. The prompts are examples, not guarantees; adapt them to your organization’s data rules and the AI tool you have approved.</p>

<h2 id="email-summaries">1. Turn Long Email Threads Into Action Lists</h2>
<p>Long email threads can mix background, repeated questions, decisions and tasks. Instead of rereading every reply, use AI to prepare a structured summary that points you back to the messages that matter.</p>
<ol>
<li>Choose a thread you are authorized to process and remove information the AI does not need.</li>
<li>Ask for the main topic, decisions, open questions, action items, owners and dates.</li>
<li>Check every commitment against the original messages before replying or updating a task board.</li>
</ol>
<p><strong>Example prompt</strong></p>
<blockquote><p>Summarize this email thread. Separate the purpose, confirmed decisions, unanswered questions, action items, named owners and stated deadlines. Do not infer missing owners or dates. Quote or point to the message that supports each important commitment.</p></blockquote>
<p><strong>Useful for:</strong> client conversations, project handovers, vendor updates and internal discussions.</p>
<p><strong>Quality check:</strong> Confirm names, amounts, deadlines and promises in the original thread. A summary is a navigation aid, not the official record of an agreement.</p>

<h2 id="meeting-notes">2. Convert Meeting Notes Into Decisions and Follow-Ups</h2>
<p>Meetings produce value only when participants understand what was decided and what happens next. AI can organize an approved transcript or rough notes into a consistent follow-up document.</p>
<ol>
<li>Start with a permitted recording, transcript or set of notes, along with the agenda.</li>
<li>Ask AI to separate decisions from ideas, discussion points and unresolved issues.</li>
<li>Move confirmed actions into your project system and share the notes for correction.</li>
</ol>
<p><strong>Example prompt</strong></p>
<blockquote><p>Organize these meeting notes into a short summary, decisions made, action items, responsible people, due dates and unresolved questions. Mark information that is missing or unclear as “not specified”. Do not create tasks that the participants did not agree to.</p></blockquote>
<p><strong>Useful for:</strong> weekly team meetings, project reviews, planning sessions and client calls.</p>
<p><strong>Quality check:</strong> Check transcription errors and confirm that owners accepted their tasks. Follow your organization’s recording, consent and retention rules.</p>

<h2 id="research-briefs">3. Build Research Briefs From Reliable Sources</h2>
<p>Research often involves collecting information from documentation, reports and articles, then comparing what each source actually says. AI can help organize the material, but the source links must remain attached to the claims.</p>
<ol>
<li>Turn a broad topic into one specific research question.</li>
<li>Collect relevant sources, preferring original documentation and clearly dated material.</li>
<li>Ask AI to group findings, identify differences and list questions the sources do not answer.</li>
<li>Open the original sources to verify important statements before using the brief.</li>
</ol>
<p><strong>Example prompt</strong></p>
<blockquote><p>Prepare a research brief answering this question: [insert question]. Use only the supplied sources. For every major claim, identify the source and its publication date. Separate supported findings, conflicting statements and unanswered questions. Do not invent statistics or citations.</p></blockquote>
<p><strong>Useful for:</strong> market research, product evaluation, competitor reviews, study preparation and business planning.</p>
<p><strong>Quality check:</strong> Verify dates, figures, quotations and context directly in the source. A generated citation is not proof that a source supports the claim.</p>

<h2 id="content-repurposing">4. Repurpose One Piece of Content Responsibly</h2>
<p>A useful article, webinar or report can be adapted into several formats. AI can speed up the first draft, while an editor ensures that each version fits its audience instead of repeating the same text everywhere.</p>
<ol>
<li>Select material you own or have permission to reuse.</li>
<li>Identify the original argument, facts, intended audience and any required attribution.</li>
<li>Request specific formats, such as an email summary, social post, checklist or presentation outline.</li>
<li>Edit each version for its platform, length and reader expectations.</li>
</ol>
<p><strong>Example prompt</strong></p>
<blockquote><p>Adapt this source into a concise professional email, a short social post and a practical checklist. Preserve the original facts and meaning. Do not add new statistics, endorsements or claims. Make each format useful on its own and retain any required attribution.</p></blockquote>
<p><strong>Useful for:</strong> publishers, educators, marketing teams and small businesses with existing material.</p>
<p><strong>Quality check:</strong> Confirm factual accuracy, permissions, links and tone. Do not make an adapted draft look like an independent test or experience that never happened.</p>

<h2 id="weekly-planning">5. Turn a Task List Into a Realistic Weekly Plan</h2>
<p>When tasks are scattered across notes and messages, deciding what to do first can take more effort than expected. AI can group a supplied task list and suggest a sequence, but you remain responsible for the priorities and calendar.</p>
<ol>
<li>Collect tasks with their real deadlines, estimated effort and dependencies.</li>
<li>Mark fixed appointments and periods when you are unavailable.</li>
<li>Ask AI to identify the most important outcomes and highlight overloaded days.</li>
<li>Review the suggested plan and place approved tasks into your calendar.</li>
</ol>
<p><strong>Example prompt</strong></p>
<blockquote><p>Organize these tasks into a realistic five-day plan. Consider the deadlines, estimated effort, dependencies and fixed commitments I supplied. Identify overloaded days and tasks that may need to move. Do not invent availability or change a deadline.</p></blockquote>
<p><strong>Useful for:</strong> freelancers, students, founders, managers and distributed teams.</p>
<p><strong>Quality check:</strong> Treat the schedule as a draft. Add buffer time for interruptions and adjust it when priorities change. For a deeper planning approach, see <a href="/articles/how-to-build-an-ai-powered-personal-productivity-system">our guide to building an AI-powered personal productivity system</a>.</p>

<h2 id="customer-support">6. Draft Consistent Customer Support Replies</h2>
<p>Support teams often answer similar questions about setup, billing, delivery or common product issues. AI can draft a response from approved help content so that agents spend less time starting from a blank page.</p>
<ol>
<li>Provide approved FAQs, product documentation and response policies.</li>
<li>Specify the tone and the actions the assistant is allowed to recommend.</li>
<li>Ask for a draft that cites the relevant policy or help article.</li>
<li>Require a support agent to review the reply before it is sent.</li>
</ol>
<p><strong>Example prompt</strong></p>
<blockquote><p>Draft a clear, friendly reply to this customer question using only the supplied support policy. Include the relevant help steps. If the policy does not answer the question, say that a human agent must review it. Do not promise refunds, discounts, account changes or exceptions.</p></blockquote>
<p><strong>Useful for:</strong> software companies, online stores, service businesses and internal help desks.</p>
<p><strong>Quality check:</strong> Escalate complaints, account access, billing disputes, legal issues and unusual cases. Remove unnecessary customer identifiers and never let an unreviewed draft make a binding promise.</p>

<h2 id="spreadsheet-cleanup">7. Find Spreadsheet Issues and Explain Formulas</h2>
<p>AI can help you understand an unfamiliar spreadsheet, spot inconsistent entries and suggest formulas. It should not silently overwrite source data or decide how missing values should be interpreted.</p>
<ol>
<li>Make a separate copy of the workbook and describe the columns.</li>
<li>Remove personal or confidential fields that are not needed.</li>
<li>Ask for possible duplicates, inconsistent formats and missing-value patterns.</li>
<li>Test proposed formulas on sample rows and compare totals with the original.</li>
</ol>
<p><strong>Example prompt</strong></p>
<blockquote><p>Review this sample spreadsheet structure. Identify possible duplicate rows, inconsistent date formats, missing values and category variations. Suggest safe cleaning steps and explain any formulas. Do not replace missing values or modify the original data.</p></blockquote>
<p><strong>Useful for:</strong> inventory lists, sales reports, survey data, expense tracking and operational reporting.</p>
<p><strong>Quality check:</strong> Validate formulas, totals, filters and assumptions. For consequential financial or business reporting, have the responsible analyst check the result.</p>

<h2 id="document-extraction">8. Extract Key Fields From Documents</h2>
<p>Invoices, proposals and forms often repeat a familiar set of fields. AI can extract those fields into a draft table, reducing manual copying while keeping the original document available for verification.</p>
<ol>
<li>Choose a document you are allowed to process.</li>
<li>Define the exact fields needed, such as date, reference number, supplier and total.</li>
<li>Ask AI to return a structured table and mark absent values as “not stated”.</li>
<li>Compare every extracted field with the document before entering it into another system.</li>
</ol>
<p><strong>Example prompt</strong></p>
<blockquote><p>Extract the document title, date, reference number, organization, total amount and stated deadlines. Return a table. Use “Not stated” when a field is absent. Preserve the wording of important terms and do not infer or calculate missing values.</p></blockquote>
<p><strong>Useful for:</strong> administration, invoice intake, proposal reviews and document filing.</p>
<p><strong>Quality check:</strong> Verify currency, decimal points, dates, names and contractual wording. Do not use AI as the final reviewer for legal, tax or compliance decisions.</p>

<h2 id="project-status">9. Prepare Project Status Updates From Confirmed Data</h2>
<p>Weekly project reporting can involve copying updates from task boards, notes and team messages. AI can turn those confirmed inputs into a standard report, making gaps and blockers easier to see.</p>
<ol>
<li>Collect the latest statuses, milestones, blockers and decisions from the source system.</li>
<li>Include the reporting period and identify information that may be out of date.</li>
<li>Ask AI to format the update into completed work, in-progress work, next steps, risks and decisions needed.</li>
<li>Have the project owner approve it before sharing with stakeholders.</li>
</ol>
<p><strong>Example prompt</strong></p>
<blockquote><p>Create a project status update from the supplied records. Include the reporting date, completed work, work in progress, upcoming milestones, blockers, risks and decisions needed. Flag missing or outdated information. Do not estimate completion percentages or delivery dates.</p></blockquote>
<p><strong>Useful for:</strong> agencies, software teams, operations groups and client reporting.</p>
<p><strong>Quality check:</strong> Confirm status with the people responsible for the work. Never present an AI-generated estimate as an approved commitment.</p>

<h2 id="knowledge-management">10. Organize Notes Into a Searchable Knowledge Base</h2>
<p>Useful information can become difficult to retrieve when it is spread across documents, bookmarks and meeting notes. AI can help create consistent summaries and tags, while the original source remains available for context.</p>
<ol>
<li>Choose a central location and a naming convention for notes.</li>
<li>Store the source link, author or organization, and date with each entry.</li>
<li>Ask AI to create a short summary, useful keywords and follow-up questions.</li>
<li>Review duplicates and outdated notes regularly.</li>
</ol>
<p><strong>Example prompt</strong></p>
<blockquote><p>Turn these notes into a searchable knowledge entry. Provide a descriptive title, short summary, key points, categories, original source links and follow-up questions. Preserve uncertainty and do not turn opinions into facts.</p></blockquote>
<p><strong>Useful for:</strong> researchers, students, consultants, publishers and teams that reuse reference material.</p>
<p><strong>Quality check:</strong> Keep original documents and citations. Review access permissions and do not store passwords, confidential records or sensitive personal information in an AI service without authorization. For more on organizing personal information, read <a href="/articles/ai-productivity-tools-for-personal-knowledge-management">our guide to AI tools for personal knowledge management</a>.</p>

<h2 id="measure-time-saved">Measure the Complete Time Saved</h2>
<p>A workflow is worthwhile only if it improves the whole task. A quick AI draft can still create extra work when it needs extensive corrections. Compare similar tasks before and after introducing the workflow.</p>
<ul>
<li><strong>Original time:</strong> How long did the task take without AI?</li>
<li><strong>AI-assisted time:</strong> Include preparation, prompting, waiting and transferring the result.</li>
<li><strong>Review time:</strong> Record the time spent checking and correcting the output.</li>
<li><strong>Quality:</strong> Check whether the result is accurate, complete and usable.</li>
<li><strong>Consistency:</strong> Repeat the test across several tasks instead of relying on one good example.</li>
</ul>
<p>Use this calculation:</p>
<p><strong>Net time saved = Original task time − AI-assisted task time − Additional review time.</strong></p>
<p>For example, if a task previously took 30 minutes and the AI-assisted process takes 12 minutes plus 5 minutes of review, the net saving is 13 minutes for that task. Record your own results; do not assume the same saving will apply to every team or workflow.</p>

<h2 id="start-small">Start With One Workflow, Then Improve It</h2>
<p>Choose the task that is frequent, repetitive and easy to verify. Write down the current process, test an AI-assisted version on a small sample, and keep the original process available until the new one proves reliable. Once it works consistently, document the prompt, approved sources, review step and owner.</p>
<p>More automation is not always better. A well-checked email summary or meeting follow-up can be more valuable than a complicated process that nobody monitors. If AI tools are making your routine harder instead of easier, review <a href="/articles/ai-productivity-mistakes-that-are-actually-making-you-slower">these common AI productivity mistakes</a> before adding another tool.</p>
<p>The goal is to reduce repetitive work while preserving accuracy, privacy and human judgment. Start small, measure the complete process, and automate only what you can reliably review.</p>
`

function countWords(html: string): number {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean).length
}

function assertProductionDatabase() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error("DATABASE_URL is missing. No database changes were made.")
  }

  let actualHost: string
  try {
    actualHost = new URL(connectionString).hostname.toLowerCase()
  } catch {
    throw new Error("DATABASE_URL is invalid. No database changes were made.")
  }

  if (actualHost !== EXPECTED_DATABASE_HOST.toLowerCase()) {
    throw new Error(
      "Database host does not match the verified production Neon host. No database changes were made.",
    )
  }
}

async function main() {
  const apply = process.argv.includes("--apply")
  const confirmed =
    process.env.NEXORA_WORKFLOWS_ARTICLE_REFRESH_CONFIRM === "YES"

  assertProductionDatabase()

  if (apply && !confirmed) {
    throw new Error(
      "Refusing to write. Set NEXORA_WORKFLOWS_ARTICLE_REFRESH_CONFIRM=YES and pass --apply.",
    )
  }

  const words = countWords(contentHtml)
  const headingCount = (contentHtml.match(/<h2\b/g) ?? []).length
  const promptCount = (contentHtml.match(/<blockquote>/g) ?? []).length
  const requiredSections = [
    "email-summaries",
    "meeting-notes",
    "research-briefs",
    "content-repurposing",
    "weekly-planning",
    "customer-support",
    "spreadsheet-cleanup",
    "document-extraction",
    "project-status",
    "knowledge-management",
  ]
  const missingSections = requiredSections.filter(
    (section) => !contentHtml.includes(`id="${section}"`),
  )

  if (
    words < 1_500 ||
    headingCount < 12 ||
    promptCount !== 10 ||
    missingSections.length > 0 ||
    /<script\b|javascript:/i.test(contentHtml)
  ) {
    throw new Error(
      "Editorial content validation failed. Expected 1,500+ words, ten workflow prompts, all ten workflow sections and safe editorial markup.",
    )
  }

  const current = await prisma.article.findUnique({
    where: { slug: ARTICLE_SLUG },
    include: {
      author: true,
      category: true,
      tags: { include: { tag: true } },
      relatedTools: { include: { tool: true } },
    },
  })

  if (!current) {
    throw new Error("Target article was not found. No changes were made.")
  }
  if (current.title !== EXPECTED_TITLE || current.status !== "PUBLISHED") {
    throw new Error(
      "Target title or publication status did not match the expected published article. No changes were made.",
    )
  }

  const changed =
    current.excerpt !== excerpt ||
    current.content !== contentHtml ||
    current.seoTitle !== seoTitle ||
    current.seoDescription !== seoDescription ||
    current.readingTime !== Math.max(1, Math.ceil(words / 225))

  console.log(apply ? "APPROVED SINGLE-ARTICLE REFRESH" : "DRY RUN ONLY")
  console.log("Matched published article:", current.slug)
  console.log("Current words:", countWords(current.content))
  console.log("Proposed words:", words)
  console.log("Workflow sections:", requiredSections.length)
  console.log("Prompt examples:", promptCount)
  console.log("Changes required:", changed)

  if (!apply || !changed) {
    console.log(
      apply
        ? "Article already matches the approved content. No database write was needed."
        : "No database changes made. Review the proposed content, then use the guarded production workflow to apply it.",
    )
    return
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  const backupDirectory = resolve(process.cwd(), "backups")
  const backupPath = resolve(
    backupDirectory,
    `nexora-ai-workflows-article-before-refresh-${timestamp}.json`,
  )

  await mkdir(backupDirectory, { recursive: true })
  await writeFile(
    backupPath,
    JSON.stringify(
      {
        createdAt: new Date().toISOString(),
        purpose:
          "Pre-update snapshot of the single AI workflows article, including editorial relationships.",
        record: current,
      },
      null,
      2,
    ) + "\n",
    { encoding: "utf8", flag: "wx" },
  )
  console.log("Single-article backup saved:", backupPath)

  const readingTime = Math.max(1, Math.ceil(words / 225))
  await prisma.$transaction(async (tx) => {
    await tx.revision.create({
      data: {
        articleId: current.id,
        title: current.title,
        excerpt: current.excerpt,
        content: current.content,
        editedBy: "NEXORA editorial indexing improvement - December 2026",
      },
    })

    await tx.article.update({
      where: { id: current.id },
      data: {
        excerpt,
        content: contentHtml,
        seoTitle,
        seoDescription,
        readingTime,
      },
    })
  })

  const verified = await prisma.article.findUnique({
    where: { slug: ARTICLE_SLUG },
    select: {
      slug: true,
      title: true,
      excerpt: true,
      content: true,
      status: true,
      readingTime: true,
      seoTitle: true,
      seoDescription: true,
      publishedAt: true,
    },
  })

  if (
    !verified ||
    verified.title !== EXPECTED_TITLE ||
    verified.status !== "PUBLISHED" ||
    verified.excerpt !== excerpt ||
    verified.content !== contentHtml ||
    verified.seoTitle !== seoTitle ||
    verified.seoDescription !== seoDescription ||
    verified.readingTime !== readingTime ||
    verified.publishedAt?.getTime() !== current.publishedAt?.getTime()
  ) {
    throw new Error("Post-update verification failed for the AI workflows article.")
  }

  console.log("Updated and verified:", verified.slug)
  console.log("Verified word count:", countWords(verified.content))
  console.log("Verified reading time:", verified.readingTime, "minutes")
  console.log("Original publishedAt, title, slug, author, category, status and relationships were preserved.")
}

main()
  .catch((error: unknown) => {
    console.error("AI workflows article refresh failed:", error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
