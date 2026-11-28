/**
 * Safe, reversible refresh of two outdated AI assistant review articles.
 * Run: node --env-file=.env --import tsx scripts/refresh-chatgpt-claude-reviews.ts
 * Exact published slugs only. Creates one immutable JSON backup and Revision rows.
 * Preserves slug, status, category, tags, tools, publish date, images and flags.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { PrismaClient, type Prisma } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error("DATABASE_URL is not configured.")
const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) })
const backupPath = resolve(process.cwd(), "chatgpt-claude-reviews-backup-2026-11-28.json")

type RefreshRow = Prisma.ArticleGetPayload<{
 select: {
  id: true
  slug: true
  title: true
  excerpt: true
  content: true
  seoTitle: true
  seoDescription: true
  status: true
  publishedAt: true
  category: { select: { slug: true } }
 }
}>

const updates = [
{
 slug: "chatgpt-review-2026",
 category: "ai-assistants",
 title: "ChatGPT Review 2026: Features, Strengths and Limitations",
 excerpt: "A practical, source-led ChatGPT review covering its assistant, research, file, voice, image and coding workflows, plan considerations, privacy settings and who may benefit.",
 seoTitle: "ChatGPT Review 2026: Features, Plans & Trade-offs",
 seoDescription: "A current, source-led ChatGPT review. Explore key capabilities, plan differences, limitations, privacy checks and how to decide whether it fits your work.",
 content: `<p><strong>Updated November 28, 2026.</strong> ChatGPT is no longer just a chat box. It is a general-purpose AI workspace whose available models, tools and usage limits depend on the plan, account, region and product surface. This review focuses on practical workflows and decision factors rather than presenting a model name or feature limit as permanent.</p>
<h2>Quick verdict</h2>
<p>ChatGPT is worth considering if you want one assistant for a broad mix of writing, learning, research, file analysis, coding and multimodal tasks. Its biggest advantage is breadth and the ability to move between different kinds of work in one place. The trade-off is that feature access and usage limits vary, and users still need to verify important outputs. It is not automatically the best choice for every specialist workflow.</p>
<h2>What ChatGPT can help you do</h2>
<h3>Writing and everyday problem-solving</h3>
<p>ChatGPT can help outline articles, rewrite drafts, explain unfamiliar topics, brainstorm options and turn rough notes into structured material. The result depends on the instructions and source material you provide. For professional publishing, treat the output as a draft: check facts, add first-hand expertise and edit it to match your audience.</p>
<h3>Research and web-based work</h3>
<p>Search and deeper research capabilities can help gather information, compare sources and organise findings where they are available on your plan. Research output is a starting point, not proof. Open the cited primary sources, confirm dates and figures, and distinguish what a source actually says from the assistant's interpretation.</p>
<h3>Files and data analysis</h3>
<p>Depending on account access, ChatGPT can work with uploaded documents and spreadsheets, explain data, produce summaries and help with calculations or visual analysis. Check formulas and totals against the original data before using results for financial or operational decisions. Large files and complex work may encounter plan-specific limits.</p>
<h3>Voice, images and other multimodal tasks</h3>
<p>ChatGPT supports a range of voice and image-related workflows, with availability and limits varying by plan and device. These capabilities can make it useful for explaining a picture, discussing an idea aloud or creating visual material. Confirm current access on the official plan page before subscribing for a particular feature.</p>
<h3>Coding and technical work</h3>
<p>It can explain code, draft functions, help debug errors and assist with larger software tasks through supported coding tools. Generated code must be reviewed, tested and checked for security before it reaches production. Do not paste credentials, private keys or confidential customer data into a consumer chat.</p>
<h2>Plans and value: what to compare</h2>
<p>OpenAI's plans differ in access to models, messages, uploads, image creation, research, memory, coding and other tools. These inclusions and limits change over time. Instead of relying on an old price or model list in a review, compare the live plan page for your country and billing currency.</p>
<ul>
<li><strong>Start with your workload:</strong> list the tasks you actually need, such as document analysis, coding or research.</li>
<li><strong>Check the limits:</strong> estimate how often you will use uploads, advanced reasoning and research.</li>
<li><strong>Test before upgrading:</strong> use the available free access on representative tasks and note where you hit a limit.</li>
<li><strong>Calculate value:</strong> upgrade only when the extra access saves enough time or improves work enough to justify the recurring cost.</li>
</ul>
<h2>Limitations and risks</h2>
<ul>
<li><strong>Incorrect answers:</strong> ChatGPT can produce plausible but inaccurate statements, citations, calculations or code.</li>
<li><strong>Changing access:</strong> features, models and usage allowances can change by plan, region and account.</li>
<li><strong>Prompt sensitivity:</strong> vague instructions and missing context can produce generic or unsuitable results.</li>
<li><strong>Privacy:</strong> review data controls and organisational policies before sharing sensitive information.</li>
<li><strong>Human review:</strong> legal, medical, financial, security and other consequential decisions require qualified review and primary-source verification.</li>
</ul>
<h2>Who should consider ChatGPT?</h2>
<p>It may suit students, professionals, creators, developers and small teams who need a flexible assistant across several types of work. It is less suitable as an unchecked source of truth or as a substitute for specialist systems that require validated, auditable outputs.</p>
<h2>How to evaluate it in 30 minutes</h2>
<ol>
<li>Choose three real tasks you repeat every week.</li>
<li>Try each task with the same input and clear success criteria.</li>
<li>Verify factual answers against primary sources and test any generated code.</li>
<li>Check whether the required tools and usage limits are included in your plan.</li>
<li>Compare the time saved with the subscription cost and your privacy requirements.</li>
</ol>
<h2>Frequently asked questions</h2>
<h3>Is ChatGPT free?</h3>
<p>OpenAI offers a free plan with limits. Paid plans provide different levels of access and additional capabilities. Check the official pricing page for the current details in your region.</p>
<h3>Is ChatGPT always accurate?</h3>
<p>No. It can make mistakes and present them confidently. Verify important claims, citations, calculations and code independently.</p>
<h3>Should a business use ChatGPT with confidential data?</h3>
<p>Only after reviewing the applicable plan's data controls, retention terms and your organisation's security requirements. Use approved business arrangements for sensitive workflows.</p>
<h2>Editorial method and disclosure</h2>
<p>This is a source-led product review based on publicly documented product and plan information, not a claim that NEXORA conducted independent laboratory benchmarks or hands-on testing of every feature. Product details were reviewed on November 28, 2026. Capabilities and availability can change. NEXORA may earn a commission from qualifying links; affiliate relationships do not determine editorial conclusions. See our <a href="/affiliate-disclosure">Affiliate Disclosure</a>.</p>
<h2>Official sources</h2>
<ul><li><a href="https://chatgpt.com/pricing/" rel="nofollow">ChatGPT plans and pricing</a></li><li><a href="https://help.openai.com/" rel="nofollow">OpenAI Help Center</a></li><li><a href="https://openai.com/policies/" rel="nofollow">OpenAI policies</a></li></ul>`
},
{
 slug: "claude-review-2026-better-than-chatgpt",
 category: "ai-assistants",
 title: "Claude Review 2026: Features, Strengths and Limitations",
 excerpt: "A source-led Claude review covering writing, long-document analysis, research, coding, Projects, plan limits, privacy and how to decide whether Claude fits your workflow.",
 seoTitle: "Claude Review 2026: Features, Plans & Trade-offs",
 seoDescription: "An up-to-date Claude review covering writing, research, long context, Claude Code, plan differences, limitations and practical buying advice.",
 content: `<p><strong>Updated November 28, 2026.</strong> Claude is Anthropic's AI assistant for conversation, writing, analysis and technical work. Its product now includes more than chat: available features can include web search, file creation, code execution, Projects, Research and developer tools. Access varies by plan, model, region and product surface.</p>
<h2>Quick verdict</h2>
<p>Claude is worth evaluating if your work involves long documents, careful writing, analysis or software development. Its appeal is a focused assistant experience and a set of tools that support ongoing work. However, no assistant is consistently correct, and Claude's usage limits, model access and features vary. Compare it with alternatives using your own tasks rather than relying on broad claims that one assistant is always smarter.</p>
<h2>What Claude can help you do</h2>
<h3>Writing and editing</h3>
<p>Claude can help organise complex drafts, improve clarity, explore alternative structures and revise text against a style brief. For published material, fact-check the claims, verify quotations and add original reporting or expertise. A fluent draft is not automatically accurate or distinctive.</p>
<h3>Long documents and Projects</h3>
<p>Claude supports file-based workflows and Projects for organising ongoing work. Anthropic documents context windows that vary by model and plan, with some current models supporting up to one million tokens. That maximum should not be treated as universal: check the model-specific context documentation and the limits that apply to your account. Large context also does not remove the need to verify whether important details were found and interpreted correctly.</p>
<h3>Research and web search</h3>
<p>Where enabled, web search and Research can help gather material and synthesise findings. Open the source links, confirm that each source supports the claim and check publication dates. For important decisions, use primary documentation rather than relying only on an AI-generated summary.</p>
<h3>Coding with Claude Code</h3>
<p>Claude Code is a developer-focused tool available on eligible plans. It can assist with understanding a repository, editing code and working through development tasks. Review proposed changes, run tests, inspect security implications and keep a recoverable version before applying substantial changes.</p>
<h3>Files and generated work</h3>
<p>Claude's product capabilities include creating files and running code in supported environments. This can help turn analysis into a practical artifact, but inspect the output for correctness, formatting and completeness before sharing it or using it in a business process.</p>
<h2>Plans and pricing: check the current offer</h2>
<p>Anthropic offers free and paid individual plans, with higher-usage tiers and separate team or enterprise offerings. The official pricing page describes differences in usage, model access and features such as Claude Code, Projects and Research. Prices and included capabilities can change, and taxes or annual billing affect the final amount. Confirm the current price and terms for your country before subscribing.</p>
<ul>
<li>Compare the actual models available to your account.</li>
<li>Check both short-window and weekly usage limits.</li>
<li>Confirm whether Claude Code, Research and the tools you need are included.</li>
<li>Test representative files and prompts before committing to a paid tier.</li>
<li>Consider whether a higher-usage plan is justified by recurring work rather than occasional peak demand.</li>
</ul>
<h2>Limitations and risks</h2>
<ul>
<li><strong>Hallucinations:</strong> Claude can still invent details, misread a source or make reasoning errors.</li>
<li><strong>Context is model-specific:</strong> headline context-window figures do not apply equally to every model, plan or workflow.</li>
<li><strong>Usage limits:</strong> long conversations, large files and model choice can affect how quickly limits are reached.</li>
<li><strong>Changing features:</strong> product availability and plan inclusions evolve; old reviews become stale quickly.</li>
<li><strong>Privacy:</strong> understand data-use settings, retention and organisational controls before uploading confidential files.</li>
</ul>
<h2>Who should consider Claude?</h2>
<p>Claude may suit writers, analysts, researchers and developers who value document-centred workflows, Projects or Claude Code. Users who need a broad set of tools should compare the current feature sets of ChatGPT and other assistants as well. The best choice depends on your actual work, required integrations, usage limits and budget.</p>
<h2>How to evaluate Claude before paying</h2>
<ol>
<li>Pick a long document, a writing task and a technical or research task you genuinely need to complete.</li>
<li>Try them using the plan and model you expect to use.</li>
<li>Check source accuracy, document retrieval and output quality manually.</li>
<li>Track how much usage the tasks consume and whether limits interrupt your workflow.</li>
<li>Compare the result with another assistant and the live plan price.</li>
</ol>
<h2>Frequently asked questions</h2>
<h3>Does Claude support a one-million-token context window?</h3>
<p>Anthropic documents up to one million tokens for selected models and plans. Other models and workflows may have different limits. Consult the current context-window help article for the exact model and product surface.</p>
<h3>Does Claude have a free plan?</h3>
<p>Yes. The free plan has usage limits. Paid tiers provide different allowances and feature access; check the live plan comparison.</p>
<h3>Is Claude better than ChatGPT?</h3>
<p>There is no universal winner. Compare both on your own writing, research, coding and file tasks, then weigh accuracy, workflow fit, usage limits and price.</p>
<h2>Editorial method and disclosure</h2>
<p>This is a source-led review of Anthropic's public product, plan and help documentation, not a claim that NEXORA independently benchmarked every model or completed hands-on testing of every feature. Product information was reviewed on November 28, 2026. Capabilities and availability can change. NEXORA may earn a commission from qualifying links; affiliate relationships do not determine editorial conclusions. See our <a href="/affiliate-disclosure">Affiliate Disclosure</a>.</p>
<h2>Official sources</h2>
<ul><li><a href="https://claude.com/pricing" rel="nofollow">Claude plans and pricing</a></li><li><a href="https://support.claude.com/" rel="nofollow">Claude Help Center</a></li><li><a href="https://support.claude.com/en/articles/8606394-how-large-is-the-context-window-on-paid-claude-plans" rel="nofollow">Claude context-window documentation</a></li></ul>`
}
] as const

async function main() {
 try {
  const rows: RefreshRow[] = []
  for (const item of updates) {
   const row = await prisma.article.findUnique({
    where: { slug: item.slug },
    select: { id:true, slug:true, title:true, excerpt:true, content:true, seoTitle:true, seoDescription:true, status:true, publishedAt:true, category:{select:{slug:true}} }
   })
   if (!row || row.status !== "PUBLISHED" || row.category.slug !== item.category) {
    throw new Error("Expected published article/category not found for " + item.slug + ". No changes made.")
   }
   rows.push(row)
  }
  const backup = { createdAt:new Date().toISOString(), note:"Original fields before targeted ChatGPT and Claude editorial refresh. Never overwrite this backup.", articles:rows }
  if (existsSync(backupPath)) {
   const existing = JSON.parse(readFileSync(backupPath,"utf8"))
   const valid = existing.articles?.length === 2 && updates.every(u=>existing.articles.some((a:any)=>a.slug===u.slug && a.content))
   if (!valid) throw new Error("Existing backup is invalid or does not contain both exact article slugs. No changes made.")
   const originalsMatch = rows.every((row:any)=> {
    const original=existing.articles.find((a:any)=>a.slug===row.slug)
    return row.content===original.content && row.title===original.title
   })
   if (!originalsMatch && !updates.every((u:any)=>rows.some((r:any)=>r.slug===u.slug && r.title===u.title))) {
    throw new Error("Current records differ from saved originals and expected updated versions. Stop for manual inspection; no changes made.")
   }
   console.log("Existing original backup validated and kept unchanged.")
  } else {
   writeFileSync(backupPath,JSON.stringify(backup,null,2)+"\n",{encoding:"utf8",flag:"wx"})
   console.log("Original backup created: "+backupPath)
  }
  await prisma.$transaction(async tx=>{
   for (const item of updates) {
    const row=rows.find((r:any)=>r.slug===item.slug)!
    if (row.title===item.title && row.content===item.content && row.seoTitle===item.seoTitle) continue
    await tx.revision.create({data:{articleId:row.id,title:row.title,excerpt:row.excerpt,content:row.content,editedBy:"NEXORA editorial refresh 2026-11-28"}})
    await tx.article.update({where:{id:row.id},data:{title:item.title,excerpt:item.excerpt,content:item.content,seoTitle:item.seoTitle,seoDescription:item.seoDescription}})
   }
  },{maxWait:10000,timeout:30000})
  for (const item of updates) {
   const verify=await prisma.article.findUnique({where:{slug:item.slug},select:{slug:true,title:true,content:true,seoTitle:true,seoDescription:true,status:true,category:{select:{slug:true}}}})
   if (!verify || verify.title!==item.title || verify.content!==item.content || verify.status!=="PUBLISHED" || verify.category.slug!==item.category) throw new Error("Post-update verification failed for "+item.slug+". Keep backup and inspect.")
   console.log("Verified: "+item.slug+" ("+item.content.replace(/<[^>]*>/g," ").split(/\\s+/).filter(Boolean).length+" words approx.)")
  }
  console.log("Both articles refreshed. Revisions created; slugs, status, category, tags, tools, publish dates and hero images preserved.")
  console.log("Backup kept at: "+backupPath)
 } finally { await prisma.$disconnect() }
}
main().catch(error=>{console.error("Safe review refresh stopped:",error);process.exitCode=1})
