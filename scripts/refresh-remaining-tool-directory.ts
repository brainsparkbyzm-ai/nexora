import "dotenv/config"
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"
const connectionString=process.env.DATABASE_URL
if(!connectionString) throw new Error("DATABASE_URL missing")
const host=new URL(connectionString).hostname.toLowerCase()
if(host!=="ep-soft-night-axzqf4t8-pooler.c-4.us-east-2.aws.neon.tech") throw new Error("Unexpected production DB host")
const prisma=new PrismaClient({adapter:new PrismaNeon({connectionString})})
const reviewDate=new Date("2026-12-12T00:00:00.000Z")
type RawProfile = [string,string,string,string,string,string]
const rawProfiles: RawProfile[] = [
  [
    "activepieces",
    "Free 1,000 credits/mo; Plus US$20/mo; Team US$200/mo; Ultimate custom",
    "Workflow automation for connecting apps, building multi-step flows, and using AI agents. Supports cloud and on-prem deployments with credit-based usage.",
    "Teams building no-code or self-hosted app automations.",
    "https://www.activepieces.com/pricing",
    "Visual flows|App integrations|AI agents|Tables|MCP|Cloud/on-prem"
  ],
  [
    "adobe-express",
    "Free; Premium US$9.99/mo (US list)",
    "Browser-based design for social graphics, short videos, presentations, and brand assets. Premium adds templates, stock assets and generative credits.",
    "Creators and small teams making marketing and social assets.",
    "https://www.adobe.com/express/pricing?country=US",
    "Graphics|Video editing|Templates|Stock assets|Brand kits|Generative AI"
  ],
  [
    "canva",
    "Free; Pro US$18/mo in US; annual billing may be lower",
    "Visual communication platform for presentations, social graphics, documents, video and brand assets. Pro expands premium content and brand tools.",
    "Individuals and small teams creating visual content.",
    "https://www.canva.com/pricing/?locale=en-US",
    "Presentations|Social graphics|Video|Templates|Brand kits|AI design"
  ],
  [
    "capcut",
    "Free; Pro US$19.99/mo; Ultra US$79/mo; Team from US$12.49/seat/mo (US)",
    "Video editor for short-form clips, captions, effects and social publishing. Paid tiers add premium templates, AI features, storage and credits.",
    "Creators and social teams editing short-form video.",
    "https://www.capcut.com/pricing/",
    "Timeline editing|Auto captions|Templates|Effects|AI video|Cloud storage"
  ],
  [
    "clickup",
    "Free Forever; Core US$9/user/mo; Business US$17/user/mo billed annually; Enterprise custom",
    "Project workspace combining tasks, docs, goals, dashboards, chat and automation. AI features and credits vary by plan.",
    "Teams managing tasks, documentation, goals and operations.",
    "https://clickup.com/pricing",
    "Tasks|Docs|Whiteboards|Goals|Dashboards|Automation|AI assistance"
  ],
  [
    "copy-ai",
    "Chat US$29/mo or US$24/mo annual equivalent; higher GTM plans high-volume/sales-led",
    "AI writing and go-to-market workflow platform for content, sales and marketing. Chat is a different offer from larger workflow plans.",
    "Marketing and sales teams coordinating repeatable content workflows.",
    "https://www.copy.ai/prices",
    "AI writing|Marketing workflows|Sales/GTM automation|Knowledge sources|Team collaboration"
  ],
  [
    "cursor-free",
    "Free; paid pricing and model usage depend on current plan/account",
    "AI-focused code editor for completion, repository-aware chat and agent-assisted changes. This record describes the free entry tier.",
    "Developers evaluating AI-assisted editing and repository chat.",
    "https://cursor.com/pricing",
    "Code completion|Codebase chat|Agent edits|Repository context|Diff review"
  ],
  [
    "cursor-pro",
    "Legacy Cursor Pro record; renewal/availability depends on existing account status",
    "Legacy subscription record for Cursor, not a separate coding product. Existing users may have legacy terms while new customers see the current plan.",
    "Existing subscribers checking legacy renewal or migration terms.",
    "https://cursor.com/pricing",
    "Legacy subscription status|AI editor access|Code completion|Codebase chat|Agent edits"
  ],
  [
    "deepseek",
    "Consumer chat app free; API pay-as-you-go by model and token",
    "General-purpose AI chat and developer models. Consumer chat and API billing are separate; API costs depend on model, token type, caching and tools.",
    "People evaluating AI chat and developers comparing token pricing.",
    "https://api-docs.deepseek.com/quick_start/pricing/",
    "AI chat|Reasoning models|Code assistance|Model API|Token billing"
  ],
  [
    "descript",
    "Free; Hobbyist US$24/mo; Creator US$35/mo; Business US$65/mo; annual equivalents lower",
    "Audio/video editor with transcript-based editing, screen recording, captions and AI production tools. Plans differ by media hours, AI usage and collaboration.",
    "Podcasters and video creators editing spoken-word content.",
    "https://www.descript.com/pricing",
    "Transcript editing|Audio/video|Screen recording|Captions|AI voice and cleanup"
  ],
  [
    "gemini",
    "Free; Google AI Plus US$4.99/mo; Pro US$19.99/mo; Ultra US$99.99 or US$199.99/mo (US tiers)",
    "Google's AI assistant across web, Android and eligible Workspace products. Subscription tiers increase model/tool access, usage and bundled storage.",
    "Google users wanting AI support for research, writing, files and productivity.",
    "https://gemini.google/us/subscriptions/?hl=en",
    "AI chat|Deep Research|Image/video tools|Gemini Live|Workspace features"
  ],
  [
    "grammarly",
    "Free; Grammarly Pro US$30/mo, US$60/quarter, or US$144/year (US)",
    "Writing assistant for grammar, clarity, tone and rewriting. Grammarly is now part of the Superhuman suite; Pro is the current individual paid plan.",
    "Individuals and teams improving written communication.",
    "https://support.grammarly.com/hc/en-us/articles/115000090011-How-much-does-Grammarly-Pro-cost",
    "Grammar|Clarity and tone|Rewriting|Plagiarism checks|Writing integrations"
  ],
  [
    "grammarly-pro",
    "Grammarly Pro US$30/mo, US$60/quarter or US$144/year (US list)",
    "Plan-specific record for Grammarly Pro, not a separate product. Pro expands writing and language support beyond the free tier.",
    "Existing subscribers comparing Grammarly Pro billing options.",
    "https://support.grammarly.com/hc/en-us/articles/115000090011-How-much-does-Grammarly-Pro-cost",
    "Advanced grammar|Tone/style|Rewriting|Plagiarism checks|Integrations"
  ],
  [
    "hugging-face",
    "Free Hub access; Pro US$9/mo; Team starts US$20/mo; Enterprise from US$500/mo",
    "Platform for hosting and discovering machine-learning models, datasets and demo apps. Paid tiers add storage, collaboration, governance and compute options.",
    "Developers and researchers exploring, sharing and deploying open models.",
    "https://huggingface.co/pricing",
    "Model Hub|Dataset Hub|Spaces|Inference Providers|ZeroGPU|Team controls|Inference Endpoints"
  ],
  [
    "ifttt",
    "Free US$0; Starter US$2.99/mo; Pro US$8.99/mo on current plan page",
    "Service connecting apps and devices through trigger/action Applets. Plans differ in Applet counts, speed, multi-action flows, webhooks and AI features.",
    "Individuals and small businesses automating apps and smart-home tasks.",
    "https://ifttt.com/plans",
    "Applets|Multi-action workflows|Webhooks|App integrations|Smart-home automations"
  ],
  [
    "ideogram",
    "Plus US$20/mo; Pro US$60/mo; Max US$125/mo; annual and Team billing differ",
    "AI image/video generation platform with prompt-led creation, private generation, editing and credits. Paid tiers increase priority credits and queue capacity.",
    "Designers creating image assets and consistent visual variations.",
    "https://ideogram.ai/pricing/subscription/",
    "Image generation|Video models|Text-in-image|Private generation|Character consistency|Priority credits"
  ],
  [
    "jasper",
    "Pro US$69/mo or US$59/mo annual equivalent; Business custom",
    "Marketing-focused AI content platform for brand-aware writing, campaigns and team content operations.",
    "Marketing teams producing brand-aligned content across campaigns.",
    "https://www.jasper.ai/pricing",
    "AI writing|Brand voice|Campaign workflows|Team collaboration|Marketing operations"
  ],
  [
    "leonardo-ai",
    "Free; Essential US$12/mo; Premium US$30/mo; Ultimate US$60/mo (US before tax)",
    "Generative image/video platform with tokens, model access, private creations and creative controls. Higher tiers add tokens, queue capacity and relaxed generation on selected models.",
    "Creators and production teams generating visual assets.",
    "https://leonardo.ai/pricing",
    "Image generation|Video generation|Model selection|Fast tokens|Private creations|Relaxed generation"
  ],
  [
    "lovable",
    "Free; Pro US$25/mo with 100 credits; Business/Enterprise terms need live check",
    "AI-assisted full-stack app builder turning natural-language requirements into editable web apps. Paid plans add credits, custom domains, permissions and collaboration.",
    "Founders and product teams prototyping web applications.",
    "https://lovable.dev/pricing",
    "Prompt-to-app|Code editing|Preview/hosting|Database connections|Custom domains|Collaboration"
  ],
  [
    "make",
    "Free up to 1,000 credits/mo; Core US$12/mo; Pro US$21/mo; Teams US$38/mo; Enterprise custom",
    "Visual automation platform connecting apps, routing data and orchestrating scenarios. Billing uses credits/operations, not Zapier task units.",
    "People building multi-step automations with branching and data mapping.",
    "https://www.make.com/pricing",
    "Scenario builder|Routers/filters|Data transformation|App/API modules|Error handling|AI modules"
  ],
  [
    "make-pro",
    "Make Pro US$21/mo on listed US monthly pricing; credits/billing basis needs live check",
    "Plan-specific Make listing, not a separate product. Pro adds capacity and workflow features on top of Core.",
    "Existing Make users comparing the Pro plan.",
    "https://www.make.com/pricing",
    "Visual scenarios|Higher credit capacity|Advanced workflow settings|App integrations|Error handling"
  ],
  [
    "mem-ai",
    "Discontinued: no new subscriptions; notes read-only Dec 18, 2026; service shuts down Jan 15, 2027",
    "Mem is being discontinued. Provider says new subscriptions/charges are paused, notes become read-only Dec 18, 2026, and service shuts down Jan 15, 2027. Lifecycle notice only.",
    "Existing users exporting notes and migrating their knowledge.",
    "https://get.mem.ai/blog/mem-is-shutting-down",
    "Existing note access|Export guidance|Historical AI note organisation"
  ],
  [
    "microsoft-copilot",
    "Free Copilot chat; other features bundled with eligible Microsoft 365 plans; regional prices vary",
    "Microsoft's assistant across web, Windows and eligible Microsoft 365 services. Feature access depends on free account, consumer M365 plan or business licence.",
    "Microsoft 365 users seeking AI help across search, documents and apps.",
    "https://www.microsoft.com/en-us/copilot/pricing/individuals",
    "Copilot chat|Web answers|Image generation|Windows integration|M365 features|Business controls"
  ],
  [
    "motion",
    "Paid plans are seat-based; price and feature bundles depend on tier and billing",
    "AI work planning and scheduling product that plans tasks, calendars and projects around deadlines and availability.",
    "Professionals and teams automating scheduling and workload planning.",
    "https://www.usemotion.com/pricing",
    "AI task scheduling|Calendar planning|Projects/tasks|Meeting coordination|Workload prioritisation"
  ],
  [
    "notion",
    "Free; Plus US$10/seat/mo; Business US$20/seat/mo; Enterprise custom; AI access varies",
    "Workspace for notes, docs, databases, projects and team knowledge. AI features are plan-dependent; some are trial-limited on Free and Plus.",
    "Teams maintaining internal documentation, databases and project knowledge.",
    "https://www.notion.com/pricing",
    "Pages/databases|Projects/tasks|Notion AI|Workspace search|Meeting notes|Agents on eligible plans"
  ],
  [
    "ollama",
    "Local runtime free; cloud pay-as-you-go; Pro US$20/mo; Max US$100/mo; team options vary",
    "Tool for running open-weight models locally and using hosted cloud options. Local inference has hardware costs; cloud use and plan allowances are metered.",
    "Developers running local models or prototyping private AI workflows.",
    "https://ollama.com/pricing",
    "Local model runtime|Model library|CLI/API|Cloud model access|Team options"
  ],
  [
    "perplexity",
    "Free; Pro US$20/mo or about US$17 annual equivalent; Max US$200/mo or about US$167 annual equivalent",
    "AI search and research assistant synthesising web sources. Paid tiers differ in research volume, model selection, file handling and advanced modes.",
    "Researchers and professionals needing source-linked web research.",
    "https://www.perplexity.ai/pro",
    "Web search/citations|Research modes|File uploads|Model selection|Collections|Higher usage tiers"
  ],
  [
    "pixlr",
    "Plus US$2.49/mo; Premium US$9.99/mo; Ultra US$24.99/mo; Ultra Max US$49.99/mo; annual equivalents lower",
    "Browser photo editor and design toolkit with image editing, background tools and AI features. Higher tiers add AI credits and premium functions.",
    "People needing browser-based photo editing and visual assets.",
    "https://pixlr.com/pricing/",
    "Photo editor|Templates|Background removal|AI image tools|Layers|Export options"
  ],
  [
    "quillbot",
    "Free; Premium US$19.95/mo, US$39.95/quarter, or US$99.95/year (US)",
    "Writing assistant focused on paraphrasing, summarising and grammar. Free tier has word/mode limits; Premium expands writing modes and checks.",
    "Students, writers and professionals revising text they have permission to use.",
    "https://quillbot.com/upgrade?product=ai-writing-tools",
    "Paraphrasing|Grammar|Summarising|AI detector|Plagiarism checks"
  ],
  [
    "reclaim-ai",
    "Free Lite; Starter US$12/seat/mo; Business US$15/seat/mo; annual discount available",
    "Scheduling assistant protecting focus time, habits, buffers and meetings in a connected calendar. Paid tiers add scheduling and team agent features.",
    "Individuals and teams optimising calendars and recurring work.",
    "https://reclaim.ai/pricing",
    "Smart scheduling|Focus time|Habits|Buffer time|Scheduling links|Calendar integrations"
  ],
  [
    "remove-bg",
    "Free preview; pay-as-you-go from US$3 for 3 credits; subscription from US$9/mo for 40 credits",
    "Image background-removal service for product photography and design. Free previews are lower-resolution; paid credits support higher-quality exports and batch/API use.",
    "Sellers and design teams needing automatic background removal.",
    "https://www.remove.bg/pricing/",
    "Background removal|High-res exports|Batch processing|API/integrations|AI photo editing"
  ],
  [
    "replit",
    "Free Starter; Core US$20/mo (US$18 annual equivalent); Pro US$100/mo (US$90 annual equivalent); extra usage may bill",
    "Browser development environment with AI-assisted app building, editing, collaboration and deployment. Plans include different credits and compute allowances.",
    "Beginners and developers prototyping and deploying apps in a browser.",
    "https://replit.com/pricing",
    "Browser IDE|AI coding agent|Preview/deploy|Database integrations|Collaboration|Usage credits"
  ],
  [
    "runway",
    "Free 125 one-time credits; Standard US$15/mo; Pro US$35/mo; Max US$95/mo; annual discounts apply",
    "AI video and creative production platform with text/image-to-video and editing workflows. Plans differ in credits, model access and team features.",
    "Creators and production teams experimenting with AI video.",
    "https://runway.com/pricing",
    "Text-to-video|Image-to-video|Video editing|Generative models|Credits|Team workflows"
  ],
  [
    "rytr",
    "Free tier; paid plan prices and word limits shown at checkout; no fixed amount asserted",
    "AI writing assistant for drafting short copy, emails, product descriptions and everyday text. Free and paid allowances follow current plan limits.",
    "Individuals and small businesses drafting marketing content.",
    "https://rytr.me/pricing",
    "AI text generation|Writing use cases|Tone/style|Paraphrasing|Draft editing"
  ],
  [
    "surfer-seo",
    "Discovery US$49/mo billed yearly; Standard US$99; Pro US$182; Peace of Mind US$299; Enterprise custom",
    "Content optimisation platform for analysing search results, planning pages and monitoring search/AI visibility. Plans vary by document and page limits.",
    "SEO and editorial teams optimising search-focused content.",
    "https://surferseo.com/pricing/",
    "Content editor|SERP analysis|Keyword research|Page tracking|AI SEO visibility|Team workflows"
  ],
  [
    "taskade",
    "Free; Starter US$6/mo annual equivalent; Pro US$10; Business US$25; Max US$100 annual equivalents",
    "Workspace combining projects, AI agents, automations and prompt-built apps. Plans include shared credit pools, users, storage and automation allowances.",
    "Small teams building AI-enabled workspaces and automations.",
    "https://www.taskade.com/pricing",
    "Projects/tasks|AI agents|Automations|Prompt-built apps|Integrations/MCP|Shared credits"
  ],
  [
    "trello",
    "Free; Standard, Premium and Enterprise paid tiers; exact amounts depend on region, term and seats",
    "Board-based project management tool built around lists, cards, due dates and integrations. Paid tiers add views, automation, administration and team capacity.",
    "Individuals and teams tracking work on visual boards.",
    "https://trello.com/pricing",
    "Kanban boards|Cards/checklists|Due dates|Automation|Paid-tier views|Integrations"
  ],
  [
    "workato",
    "Enterprise usage-based contract: platform edition fee plus usage fee; no universal public list price",
    "Enterprise integration and automation platform combining connectors, recipes, API management and data orchestration. Cost scales with edition and usage volume.",
    "Enterprise IT and operations teams integrating business systems.",
    "https://docs.workato.com/pricing/",
    "App/API integrations|Recipe automation|Data orchestration|API management|Governance|Usage reporting"
  ],
  [
    "writesonic",
    "Paid plans have monthly/annual differences; Starter has been listed from US$79/mo annual equivalent; verify live bundle",
    "AI writing and content platform with SEO and AI search visibility workflows. Plan limits vary by content generation, tracking and business operations.",
    "Content marketers and SEO teams using AI writing and visibility analysis.",
    "https://writesonic.com/pricing",
    "AI writing|Article generation|SEO workflows|AI search visibility|Brand/team controls|Usage limits"
  ],
  [
    "zapier-premium",
    "Duplicate legacy listing — no separate product/tier; use canonical Zapier profile",
    "Legacy duplicate directory row for Zapier at the same official site. Retained for historical URL compatibility but redirected to canonical Zapier.",
    "Readers following an old link to the duplicate entry.",
    "https://zapier.com/pricing",
    "Legacy URL compatibility|Canonical redirect"
  ],
  [
    "n8n",
    "Self-hosted Community Edition; Cloud Starter €20/mo and Pro €50/mo annually; Business €667/mo annually; Enterprise custom",
    "Workflow automation platform with visual editing, app integrations, code nodes and self-hosting. Cloud plans use execution allowances; self-hosting shifts maintenance to the operator.",
    "Technical teams building custom automations in cloud or self-hosted environments.",
    "https://n8n.io/pricing/",
    "Visual workflow editor|App/API integrations|Code nodes|Self-hosted edition|Cloud hosting|Execution billing"
  ],
  [
    "v0",
    "Free; Plus US$30/user/mo; Business US$100/user/mo; Enterprise custom; legacy Premium sunset",
    "Vercel's AI UI/app builder generates code from prompts and supports visual refinement, GitHub sync and deployment. Plans include credits and collaboration features.",
    "Frontend developers and product teams prototyping web applications.",
    "https://v0.app/pricing",
    "Prompt-to-UI|Code generation|Visual design|GitHub sync|Vercel deploy|Monthly credits"
  ]
 ]
const updates = rawProfiles.map(([slug,pricing,description,bestFor,url,featureString])=>({slug,pricing,description,bestFor,url,features:featureString.split("|")}))
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]??c))
const pros=(u:(typeof updates)[number])=>u.slug==="zapier-premium"?["Preserves historical link compatibility and redirects to the canonical product."]:["Official provider source is linked so readers can check current terms.","Profile distinguishes source-led information from hands-on testing."]
const cons=(u:(typeof updates)[number])=>u.slug==="zapier-premium"?["Not a separate product or subscription tier."]:["Regional price, tax, credits, seats and billing cadence can change.","This source-led profile is not a hands-on benchmark."]
const content=(u:(typeof updates)[number])=>`<p><strong>Editorial method — checked December 12, 2026.</strong> This is a source-led profile based on the provider's public product and pricing information. NEXORA has not independently hands-on tested this product for this profile and does not claim measured performance.</p><h2>What it does</h2><p>${escape(u.description)}</p><h2>Plan and pricing context</h2><p>${escape(u.pricing)}</p><p>Prices use the billing basis stated by the provider. Regional checkout prices, taxes, credits, seats, annual commitments and usage can change the total. Confirm live terms before buying.</p><h2>Who it may suit</h2><p>${escape(u.bestFor)}</p><h2>Features to evaluate</h2><ul>${u.features.map(x=>`<li>${escape(x)}</li>`).join("")}</ul><h2>Potential advantages</h2><ul>${pros(u).map(x=>`<li>${escape(x)}</li>`).join("")}</ul><h2>Limitations</h2><ul>${cons(u).map(x=>`<li>${escape(x)}</li>`).join("")}</ul><h2>Official provider source</h2><p><a href="${escape(u.url)}" target="_blank" rel="noopener noreferrer">${escape(u.url)}</a></p><p>A review date records when public information was checked; it is not proof of continuous monitoring or hands-on testing.</p>`
async function main(){
 const apply=process.argv.includes("--apply")
 if(apply&&process.env.NEXORA_REMAINING_TOOL_REFRESH_CONFIRM!=="YES") throw new Error("Set NEXORA_REMAINING_TOOL_REFRESH_CONFIRM=YES.")
 const all=await prisma.tool.findMany({include:{review:true},orderBy:{slug:"asc"}})
 if(all.length!==49) throw new Error("Expected 49 live tool rows; found "+all.length+".")
 const map=new Map(all.map(t=>[t.slug,t]))
 const missing=updates.filter(u=>!map.has(u.slug)).map(u=>u.slug)
 if(missing.length) throw new Error("Missing exact live slugs: "+missing.join(", "))
 const prior=new Set(["chatgpt","claude","github-copilot-free","github-copilot","midjourney","notion-ai","zapier"])
 if(updates.some(u=>prior.has(u.slug))) throw new Error("Targets overlap the previously verified seven.")
 console.log(apply?"APPROVED REMAINING TOOL REFRESH":"DRY RUN ONLY")
 console.log("Live records:",all.length,"Target profiles:",updates.length)
 for(const u of updates){const old=map.get(u.slug)!;console.log(JSON.stringify({slug:u.slug,oldReview:old.lastReviewedAt?.toISOString()??null,oldPricing:old.pricing,newPricing:u.pricing,source:u.url,hasReview:!!old.review}))}
 if(!apply){console.log("No database changes made.");return}
 const dir=resolve(process.cwd(),"backups");await mkdir(dir,{recursive:true})
 const path=resolve(dir,"nexora-tools-before-refresh-"+new Date().toISOString().replace(/[:.]/g,"-")+".json")
 await writeFile(path,JSON.stringify({createdAt:new Date().toISOString(),purpose:"Full backup of all live Tool and Review rows before remaining 42 profile refresh.",tools:all},null,2)+"\n",{encoding:"utf8",flag:"wx"})
 console.log("Pre-write backup:",path)
 await prisma.$transaction(async tx=>{for(const u of updates){const old=map.get(u.slug)!;await tx.tool.update({where:{slug:u.slug},data:{description:u.description,pricing:u.pricing,bestFor:u.bestFor,features:u.features,pros:pros(u),cons:cons(u),rating:null,lastReviewedAt:reviewDate}});await tx.review.upsert({where:{toolId:old.id},update:{rating:null,summary:u.description,content:content(u),pros:pros(u),cons:cons(u)},create:{toolId:old.id,rating:null,summary:u.description,content:content(u),pros:pros(u),cons:cons(u)}})}})
 const verified=await prisma.tool.findMany({where:{slug:{in:updates.map(u=>u.slug)}},include:{review:true}})
 if(verified.length!==42||verified.some(t=>!t.pricing||t.lastReviewedAt?.toISOString()!==reviewDate.toISOString()||t.rating!==null||t.review?.rating!==null||!t.review?.content?.includes("source-led profile")))throw new Error("Post-update verification failed.")
 console.log("Profiles updated and verified:",verified.length)
 console.log("Source-led reviews verified:",verified.filter(t=>!!t.review).length)
 console.log("All refreshed numeric ratings remain null.")
}
main().catch((e:unknown)=>{console.error("Remaining tool refresh failed:",e);process.exitCode=1}).finally(async()=>{await prisma.$disconnect()})
