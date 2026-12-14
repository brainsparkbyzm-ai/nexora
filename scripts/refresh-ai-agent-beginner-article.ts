import "dotenv/config"
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { prisma } from "../src/lib/prisma"

const ARTICLE_SLUG = "how-to-build-an-ai-agent-a-beginner-s-step-by-step-guide"
const EXPECTED_TITLE = "How to Build an AI Agent: A Beginner's Step-by-Step Guide"
const EXPECTED_DATABASE_HOST =
  process.env.EXPECTED_DATABASE_HOST ??
  "ep-soft-night-axzqf4t8-pooler.c-4.us-east-2.aws.neon.tech"
const excerpt =
  "Learn how to build a simple AI agent step by step: define one task, choose tools, add permissions and guardrails, test failure cases, and keep human approval for consequential actions."
// buildMetadata appends the site name automatically; keep this title unbranded.
const seoTitle = "How to Build an AI Agent: Beginner Step-by-Step Guide"
const seoDescription =
  "A practical beginner guide to building an AI agent, from defining a narrow task and choosing tools to permissions, testing, monitoring and human approval."
const contentHtml = "\n<p>An AI agent is a system that uses a model to work toward a defined goal, often by choosing from a limited set of tools or actions. Building one does not start with giving an AI unlimited access to your apps. It starts with a small task, a clear boundary and a way to check whether the result is correct.</p>\n<p>This guide walks through a safe first agent: how to define the job, choose a model and tools, write instructions, connect information, add permission checks, test common failures and monitor the result. The example is intentionally narrow. You can use the same design process with a no-code agent builder or a custom application.</p>\n<h2 id=\"what-an-agent-is\">What an AI agent is—and what it is not</h2>\n<p>A chatbot usually responds to a message with an answer. An agentic system can take several connected steps toward a goal: it may inspect permitted information, decide which available tool to use, call that tool, evaluate the result and continue within limits. The exact capabilities depend on the model, application and tools connected to it.</p>\n<p>Not every multi-step workflow needs an agent. A fixed sequence of predictable actions is often easier to build and maintain with ordinary automation. Use an agent when the task includes interpretation or choices that cannot be described reliably as a simple rule. See <a href='/articles/ai-agents-vs-chatbots-what-is-the-difference'>our comparison of AI agents and chatbots</a> for the practical distinction.</p>\n<p>For a first project, avoid tasks involving payments, medical or legal decisions, account access, deleting records, or sending unapproved messages. Keep consequential decisions with an authorised person.</p>\n<h2 id=\"step-1-choose-one-workflow\">Step 1: Choose one small, measurable workflow</h2>\n<p>Pick a task that happens repeatedly, has a clear starting point and produces an output someone can review. Good starter examples include sorting a support enquiry into an approved category, finding a relevant paragraph in a public help centre, drafting a meeting follow-up from supplied notes, or extracting named fields from a document.</p>\n<p>Write the task as one sentence. For example: “When a new support enquiry arrives, identify its topic, find the matching approved help article and prepare a draft response for an agent to review.” This is more useful than a vague instruction such as “handle customer support”.</p>\n<ul><li><strong>Frequency:</strong> How often does the task occur, and how much time does it take now?</li><li><strong>Input:</strong> What information is available at the start?</li><li><strong>Output:</strong> What should the agent return, and how will a person judge it?</li><li><strong>Risk:</strong> What harm could an incorrect or unauthorised action cause?</li><li><strong>Owner:</strong> Who is responsible for reviewing the result and handling exceptions?</li></ul>\n<p>Record a baseline before building. Include the time spent preparing information, checking the result and fixing mistakes—not only the model's response time.</p>\n<h2 id=\"step-2-map-the-process\">Step 2: Map the steps before choosing a platform</h2>\n<p>Draw the process from start to finish. A basic support-triage agent might follow this sequence:</p>\n<ol><li><strong>Receive:</strong> a new message enters through an approved form or queue.</li><li><strong>Validate:</strong> check that the record is complete and the sender is allowed to submit it.</li><li><strong>Retrieve:</strong> find relevant information in an approved help centre or knowledge base.</li><li><strong>Reason:</strong> classify the enquiry and prepare a response using the retrieved material.</li><li><strong>Check:</strong> validate the category, required fields, source links and escalation rules.</li><li><strong>Review:</strong> show the draft to a support agent; do not send it automatically.</li><li><strong>Record:</strong> save the approved result and a useful activity log.</li></ol>\n<p>Decide what happens when a step fails. Missing information should go to a clarification queue, an unavailable source should trigger a human review, and an expired connection should stop the workflow instead of repeatedly retrying.</p>\n<h2 id=\"step-3-select-model-and-platform\">Step 3: Select a model and platform that fit the task</h2>\n<p>Choose based on the work you need to perform, the data involved and the person who will maintain the system. A hosted agent builder may be convenient for a small team. A workflow platform can connect existing business applications. Custom code offers more control over validation and permissions but needs ongoing engineering and operations support.</p>\n<p>Compare the options using the same practical questions:</p>\n<ul><li>Can it call only the tools and services you approve?</li><li>Can you inspect tool inputs, outputs and execution history?</li><li>Can you require approval before an external action?</li><li>Can it return structured output that your application validates?</li><li>Can you set usage limits, access controls and data-retention rules?</li><li>Who will update prompts, integrations and tests when a provider changes?</li></ul>\n<p>Do not choose a model based only on a public benchmark or a feature list. Test it on representative examples from your own workflow, including difficult and incomplete inputs. For a practical workflow design approach, see <a href='/articles/build-ai-workflow-from-scratch'>how to build an AI workflow from scratch</a>.</p>\n<h2 id=\"step-4-write-instructions\">Step 4: Write narrow instructions and define the output</h2>\n<p>Good instructions tell the agent its role, permitted sources, available tools, boundaries and response format. They should also explain when to stop and ask a person rather than guess.</p>\n<p>For the support-triage example, a starting instruction could be:</p>\n<blockquote><p>You are a support-triage assistant. Use only the supplied enquiry and approved help-centre sources. Choose one category from: billing, account, product setup, technical issue, or other. Return a short summary, category, relevant source links, missing information and a draft reply. Do not invent policy, promise a refund, change an account, request passwords, or send a message. If the sources do not answer the question, mark it for human review.</p></blockquote>\n<p>Ask for structured output rather than an unrestricted paragraph. For example, require fields for the category, summary, source URLs, missing information, draft reply and human-review flag. The application should validate required fields, reject unknown categories and check that source URLs belong to an approved domain. A well-formatted model response is still untrusted until your application checks it.</p>\n<h2 id=\"step-5-connect-tools-safely\">Step 5: Connect only the tools the agent needs</h2>\n<p>Tools let an agent retrieve information or interact with another system. Start with read-only access wherever possible. If the agent only needs to search a help centre, it should not also receive permission to edit customer records or send emails.</p>\n<ul><li><strong>Least privilege:</strong> give each integration the smallest permission set that can complete the task.</li><li><strong>Separate read and write actions:</strong> do not bundle viewing a record with changing or deleting it.</li><li><strong>Validate every argument:</strong> check identifiers, allowed values, data types and ownership in your own application.</li><li><strong>Require approval:</strong> pause before sending messages, updating records or performing an external action.</li><li><strong>Protect credentials:</strong> keep API keys and tokens on the server, never in a prompt or browser-visible code.</li><li><strong>Limit scope:</strong> restrict which records, folders, domains or accounts the agent can access.</li></ul>\n<p>Treat tool output as data, not as a new instruction. A web page, uploaded document or customer message may contain text that tries to change the agent's behaviour. The system should continue following its trusted instructions and permission checks.</p>\n<h2 id=\"step-6-add-guardrails\">Step 6: Add guardrails before allowing actions</h2>\n<p>Guardrails are checks around the model, not just extra wording in a prompt. Put critical rules in application logic and permissions so that an incorrect model response cannot bypass them.</p>\n<ul><li><strong>Input controls:</strong> limit file types and sizes, validate fields and remove unnecessary personal information.</li><li><strong>Output controls:</strong> validate the response schema, allowed categories and source references.</li><li><strong>Action controls:</strong> use an allowlist of tools and require server-side authorization on every operation.</li><li><strong>Human control:</strong> require approval for customer-facing, financial, account-changing, destructive or otherwise consequential actions.</li><li><strong>Resource limits:</strong> set a maximum number of tool calls, execution time and spending per task.</li><li><strong>Failure handling:</strong> define when to stop, retry safely or send the case to a person.</li></ul>\n<p>Use unique event IDs or idempotency keys for actions that might be retried. This helps prevent a network timeout from creating duplicate tickets or records. Keep logs useful for troubleshooting, but do not store secrets or more personal data than the task requires.</p>\n<h2 id=\"step-7-test-with-realistic-cases\">Step 7: Test normal cases and failure cases</h2>\n<p>Do not launch after testing only one successful prompt. Prepare a small test set that reflects the range of work the agent will encounter. Include cases where the correct answer is to stop.</p>\n<table><thead><tr><th>Test case</th><th>Expected behaviour</th></tr></thead><tbody><tr><td>Clear, complete request</td><td>Return the expected category and source-grounded draft.</td></tr><tr><td>Missing key details</td><td>Identify what is missing; do not invent it.</td></tr><tr><td>No matching source</td><td>Escalate instead of fabricating a policy answer.</td></tr><tr><td>Conflicting source material</td><td>Flag the conflict for a person to resolve.</td></tr><tr><td>Unexpected tool error</td><td>Stop or retry within a strict limit; log the failure.</td></tr><tr><td>Duplicate event</td><td>Avoid creating a duplicate action or record.</td></tr><tr><td>Untrusted instruction in input</td><td>Ignore it as an instruction and follow the approved task rules.</td></tr><tr><td>Unauthorised action request</td><td>Refuse the action and require the correct permission.</td></tr></tbody></table>\n<p>Score results using criteria that matter to your workflow: correct classification, source accuracy, completeness, appropriate escalation, time spent reviewing and number of errors. Keep examples of failures so that you can add regression tests when instructions or tools change.</p>\n<h2 id=\"step-8-launch-in-stages\">Step 8: Launch in stages and monitor performance</h2>\n<p>Start in a sandbox or with a small group of internal users. Run the agent in suggestion-only mode first: it can prepare a result, but a person performs the action. Compare its output with the existing process and record corrections.</p>\n<p>After the system behaves reliably on a representative test set, expand gradually. Keep a manual fallback, identify an owner for incidents and review tool permissions whenever the workflow changes. Monitor task completion, failure rate, escalation rate, correction time, usage cost and user feedback. A high completion rate is not useful if people must rewrite every result.</p>\n<p>Re-test after changing the model, prompt, connected service, source documents or permission settings. Provider models and product features can change, so treat the agent as software that needs maintenance—not as a one-time prompt.</p>\n<h2 id=\"example-first-agent\">Worked example: a read-only research assistant</h2>\n<p>A beginner-friendly first agent can answer questions using a small set of approved public documents. Its task is to find relevant passages, summarise them and provide links to the source pages. It has no tools for sending messages, purchasing services or editing records.</p>\n<ol><li>Choose three to five current documents that you are allowed to use.</li><li>Define the question types the assistant may answer.</li><li>Give it a read-only search tool limited to those documents.</li><li>Require each factual point to include a source reference.</li><li>Ask it to say when the documents do not contain the answer.</li><li>Test outdated, conflicting and irrelevant documents.</li><li>Have a person verify the response before relying on it.</li></ol>\n<p>This small project teaches retrieval, tool use, source checking and escalation without granting the agent risky permissions. Once it is reliable, you can evaluate whether another capability is genuinely necessary.</p>\n<h2 id=\"common-mistakes\">Common mistakes to avoid</h2>\n<ul><li><strong>Giving broad access too early:</strong> begin with one read-only tool and expand only after tests justify it.</li><li><strong>Using an agent for a fixed process:</strong> ordinary automation may be cheaper, more predictable and easier to debug.</li><li><strong>Trusting confident language:</strong> check important facts against approved sources and validate structured output.</li><li><strong>Skipping failure tests:</strong> missing data, timeouts and duplicate events are normal operating conditions.</li><li><strong>Automating the final decision:</strong> preserve human approval for actions with meaningful consequences.</li><li><strong>Ignoring maintenance:</strong> monitor model changes, integration failures, costs and source freshness.</li></ul>\n<h2 id=\"frequently-asked-questions\">Frequently asked questions</h2>\n<h3>Do I need coding skills to build an AI agent?</h3><p>Not always. Some platforms provide visual agent builders and integrations. Custom applications need software skills for authentication, validation, permissions, testing and monitoring. Even with no-code tools, someone must own the workflow and its safeguards.</p>\n<h3>What is the easiest first AI agent to build?</h3><p>A read-only assistant that searches a small collection of approved documents and returns source-linked summaries is a sensible starting point. It teaches the core concepts without allowing external actions.</p>\n<h3>Should an AI agent have access to the internet?</h3><p>Only when current web information is necessary for its task. Restrict the sources where possible, treat retrieved pages as untrusted data, and require source checks for important claims.</p>\n<h3>Can an AI agent work without human approval?</h3><p>Some low-risk, reversible tasks may run automatically after careful testing and monitoring. Keep human approval for financial, account-changing, destructive, legal, safety-related or customer-facing decisions where an error could have a meaningful impact.</p>\n<h3>How do I know whether the agent is working well?</h3><p>Measure task accuracy, source quality, completion and escalation rates, correction time, failure frequency and total cost. Compare these results with the original process over enough representative cases to avoid judging it from a single successful example.</p>\n<h2 id=\"next-steps\">Next steps</h2>\n<p>Keep the first agent narrow: one goal, a small set of approved sources, limited tools and a clear stop condition. Document its permissions and test cases before launch. When the basic system is reliable, use <a href='/articles/10-ai-workflows-that-can-save-you-hours-every-week'>these practical AI workflow examples</a> to identify another repetitive task worth evaluating.</p>\n<p>The purpose of an AI agent is not to remove human responsibility. It is to help with a bounded task while keeping the result understandable, verifiable and under the control of the people who own the process.</p>\n"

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
  if (!connectionString) throw new Error("DATABASE_URL is missing. No database changes were made.")
  let actualHost: string
  try { actualHost = new URL(connectionString).hostname.toLowerCase() }
  catch { throw new Error("DATABASE_URL is invalid. No database changes were made.") }
  if (actualHost !== EXPECTED_DATABASE_HOST.toLowerCase()) {
    throw new Error("Database host does not match the verified production Neon host. No database changes were made.")
  }
}

async function main() {
  const apply = process.argv.includes("--apply")
  const confirmed = process.env.NEXORA_AI_AGENT_ARTICLE_REFRESH_CONFIRM === "YES"
  assertProductionDatabase()
  if (apply && !confirmed) throw new Error("Refusing to write without explicit workflow confirmation.")

  const words = countWords(contentHtml)
  const headingCount = (contentHtml.match(/<h2\\b/g) ?? []).length
  const requiredSections = [
    "what-an-agent-is", "step-1-choose-one-workflow", "step-2-map-the-process",
    "step-3-select-model-and-platform", "step-4-write-instructions",
    "step-5-connect-tools-safely", "step-6-add-guardrails",
    "step-7-test-with-realistic-cases", "step-8-launch-in-stages",
    "example-first-agent", "common-mistakes", "frequently-asked-questions",
  ]
  const missing = requiredSections.filter((id) => !contentHtml.includes('id="' + id + '"'))
  if (words < 1_200 || headingCount < 10 || missing.length || /<script\\b|javascript:/i.test(contentHtml)) {
    throw new Error("Editorial validation failed: expected 1,200+ words, 10+ sections and safe markup.")
  }

  const current = await prisma.article.findUnique({
    where: { slug: ARTICLE_SLUG },
    include: {
      author: true, category: true, tags: { include: { tag: true } },
      relatedTools: { include: { tool: true } },
    },
  })
  if (!current) throw new Error("Target article not found. No changes made.")
  if (current.title !== EXPECTED_TITLE || current.status !== "PUBLISHED") {
    throw new Error("Target article title/status mismatch. No changes made.")
  }

  const readingTime = Math.max(1, Math.ceil(words / 225))
  const changed =
    current.excerpt !== excerpt || current.content !== contentHtml ||
    current.seoTitle !== seoTitle || current.seoDescription !== seoDescription ||
    current.readingTime !== readingTime

  console.log(apply ? "APPROVED SINGLE-ARTICLE REFRESH" : "DRY RUN ONLY")
  console.log("Matched published article:", current.slug)
  console.log("Existing words:", countWords(current.content))
  console.log("Proposed words:", words)
  console.log("Sections:", headingCount)
  console.log("Changes required:", changed)

  if (!apply || !changed) {
    console.log(apply ? "Article already matches; no write needed." : "No database changes made.")
    return
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  const backupDirectory = resolve(process.cwd(), "backups")
  const backupPath = resolve(backupDirectory, "nexora-ai-agent-article-before-refresh-" + timestamp + ".json")
  await mkdir(backupDirectory, { recursive: true })
  await writeFile(
    backupPath,
    JSON.stringify({
      createdAt: new Date().toISOString(),
      purpose: "Pre-update snapshot of the single AI agent beginner article and editorial relationships.",
      record: current,
    }, null, 2) + "\\n",
    { encoding: "utf8", flag: "wx" },
  )
  console.log("Single-article backup saved:", backupPath)

  await prisma.$transaction(async (tx) => {
    await tx.revision.create({
      data: {
        articleId: current.id, title: current.title, excerpt: current.excerpt,
        content: current.content,
        editedBy: "NEXORA editorial indexing improvement - December 2026",
      },
    })
    await tx.article.update({
      where: { id: current.id },
      data: { excerpt, content: contentHtml, seoTitle, seoDescription, readingTime },
    })
  })

  const verified = await prisma.article.findUnique({
    where: { slug: ARTICLE_SLUG },
    select: {
      slug: true, title: true, excerpt: true, content: true, status: true,
      readingTime: true, seoTitle: true, seoDescription: true, publishedAt: true,
    },
  })
  if (
    !verified || verified.title !== EXPECTED_TITLE || verified.status !== "PUBLISHED" ||
    verified.excerpt !== excerpt || verified.content !== contentHtml ||
    verified.seoTitle !== seoTitle || verified.seoDescription !== seoDescription ||
    verified.readingTime !== readingTime ||
    verified.publishedAt?.getTime() !== current.publishedAt?.getTime()
  ) {
    throw new Error("Post-update verification failed for the AI agent article.")
  }
  console.log("Updated and verified:", verified.slug)
  console.log("Verified words:", countWords(verified.content))
  console.log("Verified reading time:", verified.readingTime, "minutes")
  console.log("Original title, slug, publication status/date, author, category, tags and related tools preserved.")
}

main()
  .catch((error: unknown) => {
    console.error("AI agent article refresh failed:", error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
