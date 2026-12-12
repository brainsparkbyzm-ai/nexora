import "dotenv/config"
import { mkdir, writeFile } from "node:fs/promises"
import { resolve } from "node:path"
import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error("DATABASE_URL is not configured.")
const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) })
const reviewDate = new Date("2026-12-11T00:00:00.000Z")
const updates = [
  {
    "slug": "chatgpt",
    "description": "OpenAI's general-purpose AI assistant supports writing, research, file analysis, coding and multimodal workflows. Models, tools, usage limits and regional access vary by plan and account; check current provider documentation before relying on a specific feature.",
    "pricing": "Freemium",
    "pros": [
      "Supports writing, research and productivity workflows in one assistant.",
      "Files, multimodal tools and coding features are available on supported plans.",
      "A free plan allows evaluation before upgrading."
    ],
    "cons": [
      "Models, tools and usage limits vary by plan and region.",
      "Generated facts, citations, calculations and code need independent review.",
      "Check data controls before sharing sensitive information."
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
    "pricing": "Freemium",
    "pros": [
      "Supports writing, analysis and document-centred workflows.",
      "Projects, Research and Claude Code are available in supported plans and surfaces.",
      "A free plan enables assessment before upgrading."
    ],
    "cons": [
      "Model access, context limits and usage allowances vary by plan.",
      "Generated analysis, citations and code need independent verification.",
      "Connected tools and advanced workflows are not available on every account."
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
    "description": "Notion AI adds AI-assisted writing, workspace search and agent-style tasks to Notion. Its current plan comparison lists Notion Agent, meeting notes, Enterprise Search and Research mode with plan-dependent or limited-trial availability; some Custom Agent usage requires separate credits.",
    "pricing": "Freemium",
    "pros": [
      "AI capabilities sit alongside existing Notion pages, databases and team knowledge.",
      "Workspace search and meeting-note workflows can reduce context switching.",
      "The plan comparison shows where access is trial, plan-dependent or credit-based."
    ],
    "cons": [
      "Some AI features are limited-trial or beta on lower tiers.",
      "Custom Agents can require credits beyond the workspace subscription.",
      "Answers need checking against source pages and workspace permissions."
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
    "description": "Zapier connects supported business apps through automated workflows and includes AI steps and agent-related features. The provider's listed US plans start with 100 tasks per month on Free, 750 on Professional and 2,000 on Team; price, task usage and AI model allowances depend on the selected plan and volume.",
    "pricing": "Paid / Free Plan",
    "pros": [
      "Managed integrations connect common business applications without custom code.",
      "Multi-step workflows, webhooks and AI steps support more than simple one-trigger automations.",
      "A free tier allows a small-volume workflow pilot."
    ],
    "cons": [
      "Task counts, premium app access and AI model usage affect total cost.",
      "Complex branching and retries need safeguards to avoid duplicate actions.",
      "A listed connector does not guarantee every trigger or action is in every plan."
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
    "pricing": "Paid",
    "pros": [
      "Supports prompt-led image creation and iterative visual workflows.",
      "Standard and higher tiers include unlimited image generation in Relax mode.",
      "Higher tiers add Stealth Mode and additional video Relax allowances."
    ],
    "cons": [
      "Generation allowances and privacy features vary by plan.",
      "Prompt results can need repeated iteration and manual editing.",
      "Commercial use and uploaded-reference permissions need checking."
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
    "pricing": "Freemium",
    "pros": [
      "Free entry point for trying AI assistance in supported development environments.",
      "Works within editor and GitHub workflows used by many teams.",
      "Can be evaluated before selecting a paid plan."
    ],
    "cons": [
      "Monthly completion, chat and agent allowances are limited.",
      "Model selection and advanced features vary by plan and account.",
      "Generated changes require code review, tests and security checks."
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
    "slug": "github-copilot",
    "description": "GitHub Copilot Business is the organization-focused Copilot plan for supported editors and GitHub workflows. GitHub currently lists Business at US$19 per granted seat per month, with 1,900 AI Credits per user and centralized policy, access and budget controls. Model access and metered usage remain subject to administrator settings and plan rules.",
    "pricing": "Paid (US$19/user/month)",
    "pros": [
      "Provides organization-level Copilot access across supported editors and GitHub surfaces.",
      "Includes 1,900 AI Credits per granted seat each month and a broad model catalogue.",
      "Adds centralized policy, budget, access management and organization controls."
    ],
    "cons": [
      "Designed for organizations, not an individual Pro subscription.",
      "AI-credit allowances and metered usage affect total cost.",
      "Feature and model availability can be restricted by administrator policies."
    ],
    "features": [
      "Unlimited code completion",
      "Cloud agent",
      "Code review",
      "Broad model catalogue",
      "Organization access and policy controls",
      "Budget controls",
      "1,900 AI Credits per granted seat/month"
    ]
  }
]
const productReviews = [
  {
    "slug": "notion-ai",
    "summary": "A source-led look at Notion AI's workspace assistant, meeting notes and research features. Current feature access varies across Notion plans, and lower tiers may offer limited-trial AI access.",
    "pros": [
      "AI-assisted writing and knowledge tools are integrated with the Notion workspace.",
      "The plan page distinguishes trial, plan-dependent and credit-based features.",
      "Workspace pages and permissions can provide context for internal questions."
    ],
    "cons": [
      "AI availability differs by plan and some features remain beta or limited trial.",
      "Workspace quality and permissions affect answer usefulness and safety.",
      "Teams should confirm data retention, meeting consent and credit requirements."
    ],
    "content": "<p><strong>Editorial method:</strong> This is a source-led product overview, not an independent hands-on test. It is based on Notion's public plan and product information checked December 11, 2026.</p><h2>What Notion AI is for</h2><p>Notion AI adds writing assistance, question answering and workflow features to the Notion workspace. Its value depends on whether a team already maintains useful pages, databases and project information in Notion. AI cannot repair incomplete or poorly maintained source material.</p><h2>Features and plan access</h2><p>Notion's current pricing comparison lists Notion Agent, AI meeting notes, Enterprise Search and Research mode, but labels several AI capabilities as limited trial on Free and Plus. Business and Enterprise include broader AI access; some Custom Agent use requires separate Notion credits. Confirm feature eligibility for the workspace before purchase.</p><h2>Current US price context</h2><table><thead><tr><th>Plan</th><th>Listed price</th><th>AI context</th></tr></thead><tbody><tr><td>Free</td><td>US$0 per seat/month</td><td>Limited-trial AI features</td></tr><tr><td>Plus</td><td>US$10 per seat/month</td><td>Limited-trial AI features</td></tr><tr><td>Business</td><td>US$20 per seat/month</td><td>Broader AI features listed</td></tr><tr><td>Enterprise</td><td>Contact sales</td><td>Enterprise controls and zero-retention terms listed</td></tr></tbody></table><p>These are provider-listed US figures and may differ by billing period, region, tax and account configuration. Review the <a href=\"https://www.notion.com/pricing\" target=\"_blank\" rel=\"noopener noreferrer\">official Notion plan comparison</a> before subscribing.</p><h2>What to evaluate</h2><ol><li>Can the assistant retrieve the correct source page and show where an answer came from?</li><li>Does it respect the viewer's existing workspace permissions?</li><li>Are meeting notes accurate enough to be edited and approved by participants?</li><li>Do database autofill and agent features behave predictably with your schemas?</li><li>Do the plan limits, credit costs and data-retention terms fit your use?</li></ol><h2>Limitations and privacy</h2><p>AI answers can be incomplete or based on stale workspace content. Verify important claims against the linked page and keep a named owner for policy documents. Notion's pricing page distinguishes data-retention terms for Enterprise and non-Enterprise plans; confirm the exact terms that apply to your workspace before adding confidential material. Meeting transcription also requires an appropriate consent process.</p><h2>Editorial view</h2><p>Notion AI is most relevant when a team already uses Notion as a maintained source of truth and wants assistance inside that workspace. Teams that mainly need general-purpose reasoning or a separate automation service should compare products designed for those jobs. NEXORA has not conducted a controlled feature benchmark for this profile.</p><p>Sources: <a href=\"https://www.notion.com/pricing\" target=\"_blank\" rel=\"noopener noreferrer\">Notion pricing</a> · <a href=\"https://www.notion.com/help\" target=\"_blank\" rel=\"noopener noreferrer\">Notion Help Centre</a>.</p>"
  },
  {
    "slug": "zapier-ai",
    "summary": "A source-led analysis of Zapier's app automation and AI workflow features, with current US task allowances, plan starting prices and reliability checks.",
    "pros": [
      "Connects supported business apps through managed trigger and action workflows.",
      "Multi-step Zaps, webhooks and AI steps support varied workflow patterns.",
      "Provider documentation describes plan tiers and task allowances."
    ],
    "cons": [
      "Task multipliers, premium app access and plan eligibility affect total cost.",
      "Retries and duplicate events need explicit safeguards and testing.",
      "Not every trigger or action is necessarily available on every plan."
    ],
    "content": "<p><strong>Editorial method:</strong> This is a source-led product overview, not a hands-on benchmark of a live Zapier account. It uses Zapier's public pricing and help documentation checked December 11, 2026.</p><h2>What Zapier does</h2><p>Zapier connects supported web applications through triggers, actions and multi-step workflows known as Zaps. AI steps can help classify, extract or draft information as part of a larger process. It is relevant when a task is moving structured information between services rather than simply generating text in a chat window.</p><h2>Current US plan context</h2><table><thead><tr><th>Plan</th><th>Starting price</th><th>Tasks shown</th></tr></thead><tbody><tr><td>Free</td><td>US$0/month</td><td>100/month</td></tr><tr><td>Professional</td><td>From US$19.99/month</td><td>750/month</td></tr><tr><td>Team</td><td>From US$69/month</td><td>2,000/month</td></tr><tr><td>Enterprise</td><td>Contact sales</td><td>Custom annual task limits</td></tr></tbody></table><p>These are starting figures on Zapier's current pricing page. Task volume, billing period, premium apps, usage and add-ons can change the actual bill. See <a href=\"https://zapier.com/pricing\" target=\"_blank\" rel=\"noopener noreferrer\">Zapier's live plan comparison</a>.</p><h2>AI steps and usage</h2><p>Zapier's AI-by-Zapier documentation distinguishes model tiers. Some model choices can consume more task allowance than standard actions. Confirm the current task multipliers and plan eligibility in the <a href=\"https://help.zapier.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Zapier Help Centre</a> rather than assuming each AI action costs one task.</p><h2>What to test</h2><ol><li>Confirm the exact trigger, action and required fields for each app.</li><li>Test missing values, duplicates, rate limits and temporary downstream failures.</li><li>Check whether retrying can create a duplicate record, payment request or message.</li><li>Inspect execution history to identify which step failed and what data was passed.</li><li>Review connected-account permissions and estimate task volume including retries.</li></ol><h2>Limitations and costs</h2><p>A connector list does not guarantee every action is available for every app, account or plan. Multi-step workflows, premium connectors, AI steps and retries may use more tasks than a first demo suggests. Include the time spent designing, monitoring and repairing workflows in the total cost.</p><p>Use ordinary rules for deterministic decisions and reserve AI for ambiguous text, classification or drafting. Validate output before writing to a system of record. Keep human approval for customer messages, financial actions, account changes and destructive operations.</p><h2>Editorial view</h2><p>Zapier is worth evaluating when you want managed connections between supported applications and a visual way to orchestrate recurring processes. It may be less suitable when you need extensive custom logic or self-hosted infrastructure. Compare it with Make, n8n and custom code using the same workflow and failure cases. This page is not a report of independent hands-on testing.</p><p>Sources: <a href=\"https://zapier.com/pricing\" target=\"_blank\" rel=\"noopener noreferrer\">Zapier pricing</a> · <a href=\"https://help.zapier.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Zapier Help Centre</a>.</p>"
  },
  {
    "slug": "midjourney",
    "summary": "A source-led product analysis of Midjourney image and video generation, current subscription pricing, generation allowances and privacy differences across tiers.",
    "pros": [
      "Supports prompt-led image creation, editing and video workflows.",
      "Standard and higher tiers include unlimited image generation in Relax mode.",
      "Higher tiers add private creation and additional video Relax allowances."
    ],
    "cons": [
      "Generation capacity and privacy features vary by plan.",
      "Creative outputs need review and often require manual editing.",
      "Commercial use and uploaded-reference permissions need checking."
    ],
    "content": "<p><strong>Editorial method:</strong> This is a source-led product overview, not independent hands-on testing or a comparative image-quality benchmark. It uses Midjourney's public pricing and plan documentation checked December 11, 2026.</p><h2>What Midjourney provides</h2><p>Midjourney is a subscription service for generating and editing images and video through prompt-led and reference-based workflows. Suitability depends on visual style, editing precision, output format, privacy requirements and volume. A polished example is not proof of consistency across a production brief.</p><h2>Current subscription pricing</h2><table><thead><tr><th>Plan</th><th>Monthly billing</th><th>Annual equivalent</th></tr></thead><tbody><tr><td>Basic</td><td>US$10/month</td><td>US$8/month, billed US$96/year</td></tr><tr><td>Standard</td><td>US$30/month</td><td>US$24/month, billed US$288/year</td></tr><tr><td>Pro</td><td>US$60/month</td><td>US$48/month, billed US$576/year</td></tr><tr><td>Mega</td><td>US$120/month</td><td>US$96/month, billed US$1,152/year</td></tr></tbody></table><p>Annual pricing is billed upfront and reflects the provider's advertised discount. Generation estimates vary by model, settings and job type. See the <a href=\"https://www.midjourney.com/pricing\" target=\"_blank\" rel=\"noopener noreferrer\">live pricing page</a> and <a href=\"https://docs.midjourney.com/\" target=\"_blank\" rel=\"noopener noreferrer\">documentation</a>.</p><h2>Plan differences</h2><ul><li>Basic includes a limited Fast allowance and no unlimited image Relax mode.</li><li>Standard, Pro and Mega include unlimited image generation in Relax mode, subject to service conditions.</li><li>Unlimited video generation in Relax mode is limited to Pro and Mega.</li><li>Stealth Mode is limited to Pro and Mega.</li></ul><h2>How to evaluate outputs fairly</h2><p>Use a documented creative brief that specifies audience, subject, aspect ratio, style, required objects and intended use. Generate variations and record prompts, model version, settings and edits. Test consistency across a series, including difficult cases such as exact text, product details, brand colours and composition. Record how much manual editing is needed before publication.</p><h2>Privacy, rights and limitations</h2><p>Confirm whether work is public or private under the plan and settings selected. Review the current subscription terms and content policies for commercial rights, permitted subjects and uploaded reference material. Do not upload client-owned or personal imagery without permission. Generated outputs may need conventional editing and rights review; Midjourney is not a guarantee of editable vector artwork or precise text layout.</p><h2>Editorial view</h2><p>Midjourney is worth evaluating for prompt-led visual creation, image iteration and video generation. Choose a plan based on the volume and privacy controls your project requires. NEXORA has not conducted a controlled hands-on image benchmark for this profile.</p><p>Sources: <a href=\"https://www.midjourney.com/pricing\" target=\"_blank\" rel=\"noopener noreferrer\">Midjourney pricing</a> · <a href=\"https://docs.midjourney.com/\" target=\"_blank\" rel=\"noopener noreferrer\">Midjourney documentation</a>.</p>"
  }
]

const comparisonUpdates = [
  {
    "slug": "cursor-vs-github-copilot-2026",
    "title": "Cursor vs GitHub Copilot 2026: IDE, Agents and Developer Workflow",
    "summary": "A source-led comparison of Cursor and GitHub Copilot across code completion, repository context, agent workflows, GitHub integration, privacy controls and plan-dependent usage. It is not an independent speed or code-quality benchmark.",
    "toolA": "cursor",
    "toolB": "github-copilot-free",
    "verdict": "Choose based on the development workflow you need. Cursor is an AI-focused editor with repository-aware chat and agent workflows. GitHub Copilot combines coding assistance with GitHub issues, pull requests and supported editor integrations. Both require code review and tests; model access and usage vary by plan.",
    "table": [
      {
        "feature": "Primary workflow",
        "toolA": "AI-first editor with repository-aware chat and agent workflow.",
        "toolB": "Coding assistance across supported editors and GitHub surfaces."
      },
      {
        "feature": "Inline completion",
        "toolA": "Available; model and usage access depend on plan and settings.",
        "toolB": "Core code completion feature; monthly allowance differs between Free and paid tiers."
      },
      {
        "feature": "Repository context",
        "toolA": "Chat and agent workflows can use indexed repository context; inspect indexing and privacy settings.",
        "toolB": "Chat and agent features use workspace/repository context where supported by the editor and plan."
      },
      {
        "feature": "Multi-file changes",
        "toolA": "Agent can propose changes across multiple files; review the complete diff.",
        "toolB": "Agent workflows can edit multiple files in supported environments; availability depends on plan/editor."
      },
      {
        "feature": "Terminal and tests",
        "toolA": "Agent workflows can use terminal commands under configured permissions; require approval for sensitive commands.",
        "toolB": "Agent mode can use tools and terminal tasks where the supported editor and plan permit."
      },
      {
        "feature": "GitHub workflow",
        "toolA": "Connects to repository workflows, but the main surface is the Cursor editor.",
        "toolB": "Native GitHub integration includes supported PR, issue and code-review workflows."
      },
      {
        "feature": "Pricing and usage",
        "toolA": "Check live plan pricing and included model usage; usage limits and third-party model costs can change.",
        "toolB": "GitHub lists Free, Pro, Pro+ and Max tiers with different AI-credit allowances; metered usage may apply."
      },
      {
        "feature": "Privacy and controls",
        "toolA": "Review code indexing, privacy mode, retention and provider/model routing.",
        "toolB": "Review policy settings, model availability, content exclusions and organisation controls."
      },
      {
        "feature": "Best evaluation",
        "toolA": "Run the same bug fix and multi-file feature task in a representative repository.",
        "toolB": "Run the identical completion, bug fix, PR review and bounded agent task."
      }
    ],
    "faq": [
      {
        "question": "Which tool writes code faster?",
        "answer": "This comparison does not claim a speed winner. Benchmark both on the same repository, task, model and acceptance criteria, and include human review time."
      },
      {
        "question": "Can Copilot Free be compared with paid Cursor?",
        "answer": "Only as a clearly labelled plan comparison. Free and paid tiers have different model and usage allowances; compare the exact plan used for each trial."
      },
      {
        "question": "Should AI agents be allowed to merge code automatically?",
        "answer": "Keep human review before merging, deploying or changing production configuration. Run project tests and security checks on every proposed diff."
      }
    ],
    "sources": [
      "https://cursor.com/pricing",
      "https://cursor.com/security",
      "https://github.com/features/copilot/plans",
      "https://docs.github.com/en/copilot"
    ]
  },
  {
    "slug": "zapier-vs-make-2026",
    "title": "Zapier vs Make 2026: Automation Workflows, Errors and Pricing Models",
    "summary": "A source-led comparison of Zapier and Make for app automation. It explains the difference between task and operation billing, workflow design, AI steps and error handling; it is not a live-account benchmark.",
    "toolA": "zapier-ai",
    "toolB": "make-com",
    "verdict": "Neither platform is a universal winner. Zapier is worth evaluating for managed integrations and straightforward trigger/action workflows. Make offers a visual scenario builder with routers, filters and data transformation. Test the same process and failure cases in both, and compare the exact monthly usage model.",
    "table": [
      {
        "feature": "Workflow model",
        "toolA": "Zaps use triggers and actions, including multi-step workflows.",
        "toolB": "Scenarios connect modules with routers, filters and data transformations."
      },
      {
        "feature": "Usage measurement",
        "toolA": "Billing uses tasks; task count depends on successful actions and plan rules.",
        "toolB": "Billing uses operations/credits; module execution and scenario design affect consumption. These units are not directly interchangeable."
      },
      {
        "feature": "App integrations",
        "toolA": "Broad app directory; confirm that the exact trigger and action exist for your app and plan.",
        "toolB": "App modules and HTTP/API options; confirm the required module and fields are supported."
      },
      {
        "feature": "AI steps",
        "toolA": "AI by Zapier and related automation capabilities are plan/model dependent; check task multipliers.",
        "toolB": "AI modules and agent-related features are available in supported workflows; connection, model and credit requirements vary."
      },
      {
        "feature": "Branching and data handling",
        "toolA": "Filters, paths and app steps support common conditional routing.",
        "toolB": "Visual routers, filters and mapping provide explicit branching and data transformation."
      },
      {
        "feature": "Error recovery",
        "toolA": "Execution history and supported replay/error-handling options should be tested for the selected plan.",
        "toolB": "Error-handler routes and incomplete executions can provide recovery options; configure them for each scenario."
      },
      {
        "feature": "Hosting",
        "toolA": "Managed cloud service; review account access, retention and security settings.",
        "toolB": "Managed cloud service; review account access, retention and security settings."
      },
      {
        "feature": "Cost estimate",
        "toolA": "Estimate tasks from successful action volume, AI steps, retries and premium app use.",
        "toolB": "Estimate operations/credits from module execution count, loops, retries and scheduled frequency."
      },
      {
        "feature": "Best evaluation",
        "toolA": "Build the same form-to-CRM workflow and test duplicate triggers, failed actions and task volume.",
        "toolB": "Build the same workflow and test routers, error handlers, incomplete executions and operation usage."
      }
    ],
    "faq": [
      {
        "question": "Is one Zapier task equal to one Make operation?",
        "answer": "No. The billing units are defined differently. Model the exact workflow in each provider and estimate usage from its execution history."
      },
      {
        "question": "Which platform is easier for beginners?",
        "answer": "It depends on the apps, branches and maintenance owner. Build a small workflow in both and ask the person who will maintain it to troubleshoot a failed run."
      },
      {
        "question": "Can either platform safely run AI actions unattended?",
        "answer": "Only low-risk, reversible tasks should be considered for unattended execution after testing. Keep approval before financial, account-changing, destructive or customer-facing actions."
      }
    ],
    "sources": [
      "https://zapier.com/pricing",
      "https://help.zapier.com/",
      "https://www.make.com/en/pricing",
      "https://help.make.com/Overview-of-error-handling"
    ]
  },
  {
    "slug": "chatgpt-vs-claude-2026",
    "title": "ChatGPT vs Claude 2026: Research, Coding, Writing and Plan Differences",
    "summary": "A source-led comparison of ChatGPT and Claude across research workflows, coding agents, files, integrations, usage limits and business controls. It explains where their products differ without claiming an independent model-quality winner or a hands-on NEXORA benchmark. Provider details checked December 12, 2026; confirm your own region and plan.",
    "toolA": "chatgpt-plus",
    "toolB": "claude-pro",
    "verdict": "There is no universal winner. ChatGPT and Claude both cover writing, research, file analysis and coding, but their agent workflows, connected tools, product surfaces and plan limits differ. Choose by testing the same representative tasks against the features and data controls on the exact plans you intend to use. NEXORA has not run a controlled head-to-head model benchmark.",
    "table": [
      {
        "feature": "Main product workflow",
        "toolA": "A broad assistant spanning text, files, image creation, voice, custom GPTs and connected apps on eligible plans.",
        "toolB": "An assistant centred on conversation, document work, Projects, Research and connected tools on eligible plans."
      },
      {
        "feature": "Research workflow",
        "toolA": "Deep Research is a multi-step research mode on supported plans; web search is also available with plan-dependent limits.",
        "toolB": "Research can search and synthesise web sources when enabled; access and usage are plan-dependent."
      },
      {
        "feature": "Coding agent",
        "toolA": "Codex supports delegated coding tasks in supported product surfaces and plans; repository access and execution environment depend on setup.",
        "toolB": "Claude Code is a terminal-oriented coding agent for inspecting and editing repositories and running commands with configured permissions."
      },
      {
        "feature": "Writing and editing",
        "toolA": "Supports drafting, editing, file-based writing and custom GPT workflows; output still needs source and factual review.",
        "toolB": "Supports drafting, editing and document-centred analysis; output still needs source and factual review."
      },
      {
        "feature": "Files and long documents",
        "toolA": "File upload, data analysis and context capacity vary by model, plan and file type.",
        "toolB": "Document upload, Projects and context capacity vary by model, plan and file type."
      },
      {
        "feature": "Integrations and extensions",
        "toolA": "Custom GPTs, apps and connected tools are available on eligible plans; workspace and region restrictions may apply.",
        "toolB": "Connectors and Model Context Protocol integrations are available on supported plans and configurations; admin settings may restrict them."
      },
      {
        "feature": "Multimodal workflows",
        "toolA": "Image generation and voice features are available in supported ChatGPT surfaces; video and other tools have separate plan limits.",
        "toolB": "Claude supports image and document understanding plus supported visual and computer-use workflows; feature availability depends on product surface and plan."
      },
      {
        "feature": "Projects and persistent context",
        "toolA": "Projects, memory and custom GPTs provide different ways to organise ongoing work; limits depend on plan and settings.",
        "toolB": "Projects and profile preferences support ongoing work; capacity and access vary by plan."
      },
      {
        "feature": "Usage and context limits",
        "toolA": "Limits vary by model, tool, plan, account and current capacity; check the live plan and model details.",
        "toolB": "Limits vary by model, feature, plan and rolling usage window; check the live plan and model details."
      },
      {
        "feature": "Privacy and business controls",
        "toolA": "Consumer data settings differ from Business and Enterprise terms; compare the exact workspace plan and admin controls.",
        "toolB": "Consumer data settings differ from Team and Enterprise terms; compare the exact workspace plan and admin controls."
      },
      {
        "feature": "Price and API costs",
        "toolA": "Check current regional subscription price, included usage and API billing separately on OpenAI's official pages.",
        "toolB": "Check current regional subscription price, included usage and separate Console/API billing on Anthropic's official pages."
      },
      {
        "feature": "Fair way to compare",
        "toolA": "Use the same prompts, source files, research brief and coding task; log accuracy, citations, corrections, time and usage.",
        "toolB": "Use the same prompts, source files, research brief and coding task; log accuracy, citations, corrections, time and usage."
      }
    ],
    "faq": [
      {
        "question": "Which is better for research?",
        "answer": "Both offer research-oriented workflows, but this comparison does not claim a source-quality winner. Run the same research brief, open the cited sources and record coverage, freshness, citation accuracy and correction time."
      },
      {
        "question": "Which is better for coding?",
        "answer": "Codex and Claude Code use different agent workflows. Test both on the same repository issue, require a reviewable diff, run the same tests and include human review time."
      },
      {
        "question": "Do ChatGPT Plus and Claude Pro include API usage?",
        "answer": "A consumer chat subscription should not be assumed to include the provider API. Check current account terms and API-console billing separately before estimating production costs."
      },
      {
        "question": "Do they have the same privacy settings?",
        "answer": "No. Consumer settings and organisation plans have different data-use and admin terms. Compare the specific plan, settings, region and workspace policy before sharing confidential information."
      },
      {
        "question": "How should I choose?",
        "answer": "List your recurring tasks, use the same representative prompts and files in both products, and record output quality, corrections, usage limits, integrations and cost. Choose by your own evidence instead of a universal score."
      }
    ],
    "sources": [
      "https://chatgpt.com/pricing/",
      "https://claude.com/pricing",
      "https://developers.openai.com/codex/",
      "https://docs.anthropic.com/en/docs/claude-code/overview",
      "https://openai.com/index/introducing-deep-research/",
      "https://anthropic.com"
    ]
  }
]

async function main() {
  const apply = process.argv.includes("--apply")
  if (apply && process.env.NEXORA_AUDIT_TOOL_REFRESH_CONFIRM !== "YES") throw new Error("Refusing to write without NEXORA_AUDIT_TOOL_REFRESH_CONFIRM=YES.")
  const allTools = await prisma.tool.findMany({ include:{review:true,_count:{select:{relatedArticles:true,comparisonsA:true,comparisonsB:true,affiliateClicks:true}}}, orderBy:{slug:"asc"} })
  if (allTools.length < updates.length) throw new Error("Directory returned fewer records than the required verified profile set; found "+allTools.length+".")
  const bySlug = new Map(allTools.map((item)=>[item.slug,item]))
  const resolveTool = (slug: string): (typeof allTools)[number] => {
    const exact = bySlug.get(slug)
    if (exact) return exact
    // Resolve historical seed slugs only through exact product names and official provider domains.
    const aliases: Record<string, { name: string; hostname: string; canonicalSlug?: string }> = {
      "zapier-ai": { name: "zapier", hostname: "zapier.com", canonicalSlug: "zapier" },
      "cursor": { name: "cursor", hostname: "cursor.com" },
      "make-com": { name: "make", hostname: "make.com" },
    }
    const alias = aliases[slug]
    if (alias) {
      const matches = allTools.filter((item) => {
        let hostname = ""
        try { hostname = new URL(item.websiteUrl).hostname.toLowerCase().replace(/^www[.]/, "") } catch {}
        return item.name.trim().toLowerCase() === alias.name && hostname === alias.hostname
      })
      const canonical = alias.canonicalSlug
        ? matches.filter((item) => item.slug === alias.canonicalSlug)
        : matches
      if (canonical.length === 1) return canonical[0]!
      throw new Error("Could not uniquely resolve " + slug + " using official provider identity. Candidates and references: " + JSON.stringify(matches.map((item) => ({ slug: item.slug, name: item.name, websiteUrl: item.websiteUrl, lastReviewedAt: item.lastReviewedAt, relatedArticles: item._count.relatedArticles, comparisonsA: item._count.comparisonsA, affiliateClicks: item._count.affiliateClicks }))))
    }
    throw new Error("Missing tool " + slug + ".")
  }
  const resolvedTools = new Map<string, (typeof allTools)[number]>()
  for (const item of updates) resolvedTools.set(item.slug, resolveTool(item.slug))
  for (const item of productReviews) resolvedTools.set(item.slug, resolveTool(item.slug))
  for (const item of comparisonUpdates) {
    resolvedTools.set(item.toolA, resolveTool(item.toolA))
    resolvedTools.set(item.toolB, resolveTool(item.toolB))
  }
  for (const [requestedSlug, resolved] of resolvedTools) if (requestedSlug !== resolved.slug) console.log("Resolved existing tool slug:", requestedSlug, "->", resolved.slug, "(", resolved.name, resolved.websiteUrl, ")")
  const reviewsToApply = productReviews.map((r)=>({ ...r,toolId:resolvedTools.get(r.slug)!.id }))
  const pendingProfiles = updates.filter((p)=>{
    const current=resolvedTools.get(p.slug)!
    return current.description!==p.description || current.pricing!==p.pricing ||
      JSON.stringify(current.pros)!==JSON.stringify(p.pros) ||
      JSON.stringify(current.cons)!==JSON.stringify(p.cons) ||
      JSON.stringify(current.features)!==JSON.stringify(p.features) ||
      current.rating!==null || current.lastReviewedAt?.toISOString()!==reviewDate.toISOString()
  })
  const pendingReviews = productReviews.filter((r)=>{
    const current=resolvedTools.get(r.slug)!.review
    return !current || current.rating!==null || current.summary!==r.summary ||
      current.content!==r.content || JSON.stringify(current.pros)!==JSON.stringify(r.pros) ||
      JSON.stringify(current.cons)!==JSON.stringify(r.cons)
  })
  const toolRatingCount=allTools.filter(t=>t.rating!==null).length
  const reviewRatingCount=await prisma.review.count({where:{rating:{not:null}}})
  console.log(apply?"APPROVED SOURCE-LED AUDIT REFRESH":"DRY RUN ONLY")
  console.log("Tool profiles checked:",allTools.length)
  console.log("Verified profiles with date/content changes:",pendingProfiles.length)
  console.log("Legacy unsupported tool ratings to remove:",toolRatingCount)
  console.log("Legacy unsupported review ratings to remove:",reviewRatingCount)
  console.log("Notion AI, Zapier and Midjourney reviews to update:",pendingReviews.length)
  for(const p of updates) console.log("- "+p.slug+": "+(resolvedTools.get(p.slug)!.lastReviewedAt?.toISOString()??"no date")+" -> "+reviewDate.toISOString())
  if(!apply){console.log("No database changes made.");return}
  const backupDir=resolve(process.cwd(),"backups")
  const filename="nexora-full-tool-directory-before-december-audit-"+new Date().toISOString().replace(/[:.]/g,"-")+".json"
  await mkdir(backupDir,{recursive:true})
  await writeFile(resolve(backupDir,filename),JSON.stringify({createdAt:new Date().toISOString(),purpose:"Backup of all tool directory profiles and review rows before December audit changes.",tools:allTools},null,2)+"\n",{encoding:"utf8",flag:"wx"})
  await prisma.$transaction(async(tx)=>{
    await tx.tool.updateMany({where:{rating:{not:null}},data:{rating:null}})
    await tx.review.updateMany({where:{rating:{not:null}},data:{rating:null}})
    for(const p of updates) await tx.tool.update({where:{slug:resolvedTools.get(p.slug)!.slug},data:{description:p.description,pricing:p.pricing,pros:p.pros,cons:p.cons,features:p.features,rating:null,lastReviewedAt:reviewDate}})
    for(const r of reviewsToApply) await tx.review.upsert({where:{toolId:r.toolId},update:{rating:null,summary:r.summary,content:r.content,pros:r.pros,cons:r.cons},create:{toolId:r.toolId,rating:null,summary:r.summary,content:r.content,pros:r.pros,cons:r.cons}})

    for (const comparison of comparisonUpdates) {
      const toolA = resolvedTools.get(comparison.toolA) 
      const toolB = resolvedTools.get(comparison.toolB)
      if (!toolA || !toolB) throw new Error("Comparison tool missing: " + comparison.slug)
      await tx.comparison.upsert({
        where: { slug: comparison.slug },
        update: {
          title: comparison.title, summary: comparison.summary, toolAId: toolA.id, toolBId: toolB.id,
          winnerToolId: null, featureTable: comparison.table, faq: comparison.faq,
          verdict: comparison.verdict + " Sources: " + comparison.sources.join(" · "),
        },
        create: {
          slug: comparison.slug, title: comparison.title, summary: comparison.summary, toolAId: toolA.id, toolBId: toolB.id,
          winnerToolId: null, featureTable: comparison.table, faq: comparison.faq,
          verdict: comparison.verdict + " Sources: " + comparison.sources.join(" · "),
        },
      })
    }
  })
  const [verifiedTools,verifiedReviews,remainingToolRatings,remainingReviewRatings]=await Promise.all([
    prisma.tool.findMany({where:{slug:{in:updates.map(p=>resolvedTools.get(p.slug)!.slug)}},select:{slug:true,rating:true,lastReviewedAt:true}}),
    prisma.review.findMany({where:{tool:{slug:{in:productReviews.map(p=>resolvedTools.get(p.slug)!.slug)}}},select:{rating:true,content:true,tool:{select:{slug:true}}}}),
    prisma.tool.count({where:{rating:{not:null}}}),
    prisma.review.count({where:{rating:{not:null}}})
  ])
  if(verifiedTools.length!==updates.length||verifiedTools.some(t=>t.rating!==null||t.lastReviewedAt?.toISOString()!==reviewDate.toISOString())) throw new Error("Profile verification failed.")
  if(verifiedReviews.length!==productReviews.length||verifiedReviews.some(r=>r.rating!==null||!r.content)) throw new Error("Review verification failed.")
  if(remainingToolRatings!==0||remainingReviewRatings!==0) throw new Error("Unsupported ratings remain.")
  console.log("Updated and verified source-led profiles:",verifiedTools.length)
  console.log("Updated and verified source-led reviews:",verifiedReviews.length)
  console.log("Unsupported ratings remaining (tools/reviews):",remainingToolRatings,remainingReviewRatings)
  console.log("Source-led comparisons created or updated:",comparisonUpdates.length)
  console.log("Unresearched profile dates were left unchanged.")
}
main().catch((error)=>{console.error("Audit tool refresh failed:",error);process.exitCode=1}).finally(async()=>{await prisma.$disconnect()})
