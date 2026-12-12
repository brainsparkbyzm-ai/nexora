export const TOOL_PRICING_AUDIT_DATE = new Date("2026-12-12T00:00:00.000Z")

export type ToolPricingAuditEntry = {
  pricing: string
  sourceUrl: string
  name?: string
  description?: string
}

export const TOOL_PRICING_AUDIT: Record<string, ToolPricingAuditEntry> = {
  "activepieces": {
    "pricing": "Free; paid plans from US$20/mo; Team from US$200/mo; enterprise custom",
    "sourceUrl": "https://www.activepieces.com/pricing/"
  },
  "adobe-express": {
    "pricing": "Free; Premium from US$9.99/mo (US pricing; regional offers vary)",
    "sourceUrl": "https://www.adobe.com/express/pricing.html"
  },
  "canva": {
    "pricing": "Free; Pro from US$18/mo; Business from US$25/seat/mo (US pricing; billing and region vary)",
    "sourceUrl": "https://www.canva.com/pricing/"
  },
  "capcut": {
    "pricing": "Free; Pro from US$19.99/mo; higher tiers and regional prices vary",
    "sourceUrl": "https://www.capcut.com/pricing/"
  },
  "chatgpt": {
    "pricing": "Free; Go from US$8/mo; Plus US$20/mo; Pro from US$100/mo (US prices; regional offers vary)",
    "sourceUrl": "https://chatgpt.com/pricing/"
  },
  "claude": {
    "pricing": "Free; Pro US$20/mo or US$17/mo annual equivalent; Max from US$100/mo; Ultra US$200/mo",
    "sourceUrl": "https://claude.com/pricing"
  },
  "clickup": {
    "pricing": "Free; Core from US$9/user/mo and Business from US$17/user/mo (annual US billing); Enterprise custom",
    "sourceUrl": "https://clickup.com/pricing"
  },
  "copy-ai": {
    "pricing": "Chat from US$29/mo; GTM plans from US$1,000/mo; higher tiers/custom pricing",
    "sourceUrl": "https://www.copy.ai/prices"
  },
  "cursor-free": {
    "pricing": "Free plan; current paid tiers from US$8/mo; plan names and legacy Pro terms can differ",
    "sourceUrl": "https://cursor.com/docs/models-and-pricing"
  },
  "cursor-pro": {
    "pricing": "Current paid tiers from US$8/mo; legacy Pro subscriptions and newer tier names differ",
    "sourceUrl": "https://cursor.com/docs/models-and-pricing",
    "name": "Cursor Pro (legacy plan label)"
  },
  "deepseek": {
    "pricing": "Free web/app chat; API billed per model and token usage",
    "sourceUrl": "https://api-docs.deepseek.com/quick_start/pricing/"
  },
  "descript": {
    "pricing": "Free; Hobbyist from US$24/mo or US$16/mo annual equivalent; Creator and Business tiers cost more",
    "sourceUrl": "https://www.descript.com/pricing"
  },
  "github-copilot-free": {
    "pricing": "Free tier; paid individual plans from US$10/mo; business plans are separate",
    "sourceUrl": "https://github.com/features/copilot/plans"
  },
  "github-copilot": {
    "pricing": "Business US$19/seat/mo; 1,900 AI Credits/user/month; usage and admin rules apply",
    "sourceUrl": "https://github.com/features/copilot/plans"
  },
  "gemini": {
    "pricing": "Free Gemini access; paid Google AI plans vary by country, bundle and account",
    "sourceUrl": "https://one.google.com/about/google-ai-plans/"
  },
  "grammarly": {
    "pricing": "Free; Pro from US$12/mo annual equivalent or US$30 monthly",
    "sourceUrl": "https://www.grammarly.com/plans"
  },
  "grammarly-pro": {
    "pricing": "Pro US$30 monthly or US$12/mo annual equivalent; bundle and regional prices vary",
    "sourceUrl": "https://support.grammarly.com/hc/en-us/articles/115000090011-How-much-does-Grammarly-Pro-cost"
  },
  "hugging-face": {
    "pricing": "Free Hub access; Pro US$9/mo; Team and Enterprise are higher tiers",
    "sourceUrl": "https://huggingface.co/pricing"
  },
  "ifttt": {
    "pricing": "Free; Starter US$2.99/mo; Pro US$7.99/mo; Pro+ US$19.99/mo (US pricing)",
    "sourceUrl": "https://ifttt.com/plans"
  },
  "ideogram": {
    "pricing": "Free; Plus US$20/mo or US$15/mo annual equivalent; Pro US$60/mo or US$42/mo annual equivalent",
    "sourceUrl": "https://ideogram.ai/pricing/"
  },
  "jasper": {
    "pricing": "Pro US$69/mo or US$59/mo annual billing; Business custom",
    "sourceUrl": "https://www.jasper.ai/pricing"
  },
  "leonardo-ai": {
    "pricing": "Free; Essential US$12/mo; Premium US$30/mo; Ultimate US$60/mo",
    "sourceUrl": "https://leonardo.ai/pricing"
  },
  "lovable": {
    "pricing": "Free; Pro from US$25/mo; Business from US$50/mo; Enterprise custom",
    "sourceUrl": "https://lovable.dev/pricing"
  },
  "make": {
    "pricing": "Free; Core from US$12/mo; Pro US$21/mo; Teams US$38/mo (US pricing; operation limits apply)",
    "sourceUrl": "https://www.make.com/pricing"
  },
  "make-pro": {
    "pricing": "Pro tier from US$21/mo (US pricing; operations and billing term affect total cost)",
    "sourceUrl": "https://www.make.com/pricing"
  },
  "mem-ai": {
    "pricing": "Winding down — read-only from Dec 18, 2026; scheduled shutdown Jan 15, 2027. No new paid subscriptions.",
    "sourceUrl": "https://get.mem.ai/pricing",
    "name": "Mem (winding down)",
    "description": "Mem has announced that the product is winding down: it becomes read-only on December 18, 2026 and is scheduled to shut down on January 15, 2027. Do not purchase or rely on it for a new workflow; export important data before shutdown."
  },
  "microsoft-copilot": {
    "pricing": "Free Copilot chat; Microsoft 365 Copilot Business add-on from US$25.20/user/mo (US monthly billing); consumer bundles differ",
    "sourceUrl": "https://www.microsoft.com/en-us/microsoft-365/copilot/pricing"
  },
  "midjourney": {
    "pricing": "Paid only; Basic US$10/mo, Standard US$30/mo, Pro US$60/mo, Mega US$120/mo (US pricing)",
    "sourceUrl": "https://www.midjourney.com/pricing"
  },
  "motion": {
    "pricing": "AI plans from US$19/seat/mo; Business from US$29/seat/mo (plan and billing term vary)",
    "sourceUrl": "https://www.usemotion.com/pricing"
  },
  "notion": {
    "pricing": "Free; Plus from US$10/seat/mo and Business from US$20/seat/mo on annual billing",
    "sourceUrl": "https://www.notion.com/pricing"
  },
  "notion-ai": {
    "pricing": "Notion AI availability and usage depend on plan; Plus from US$10/seat/mo and Business from US$20/seat/mo annual billing",
    "sourceUrl": "https://www.notion.com/pricing"
  },
  "ollama": {
    "pricing": "Local model runner free; cloud pay-as-you-go; Pro US$20/mo; Max US$100/mo; Team US$500/mo early access",
    "sourceUrl": "https://ollama.com/pricing"
  },
  "perplexity": {
    "pricing": "Free; Pro US$20/mo or US$17/mo annual equivalent; Max from US$200/mo (US pricing)",
    "sourceUrl": "https://www.perplexity.ai/pro"
  },
  "pixlr": {
    "pricing": "Free access; Plus US$2.49/mo; Premium US$9.99/mo; Ultra US$24.99/mo (billing offers vary)",
    "sourceUrl": "https://pixlr.com/pricing/"
  },
  "quillbot": {
    "pricing": "Free; Premium US$19.95 monthly or about US$8.33/mo on annual billing",
    "sourceUrl": "https://quillbot.com/premium"
  },
  "reclaim-ai": {
    "pricing": "Lite free; Starter US$12/mo or US$10 annual equivalent; Business US$18/mo or US$15 annual equivalent",
    "sourceUrl": "https://reclaim.ai/pricing"
  },
  "remove-bg": {
    "pricing": "Free preview credits; paid subscriptions and pay-as-you-go credit packs; 40-credit subscription from US$9/mo",
    "sourceUrl": "https://www.remove.bg/pricing"
  },
  "replit": {
    "pricing": "Free Starter; Core US$20/mo or US$18 annual equivalent; Pro US$100/mo or US$90 annual equivalent",
    "sourceUrl": "https://replit.com/pricing"
  },
  "runway": {
    "pricing": "Free; Standard US$15/mo or US$12 annual equivalent; Pro US$35/mo; Max US$95/mo",
    "sourceUrl": "https://runway.com/pricing"
  },
  "rytr": {
    "pricing": "Current plan and active product status require confirmation; do not rely on historical prices",
    "sourceUrl": "https://rytr.me/pricing",
    "name": "Rytr (pricing under review)",
    "description": "NEXORA has not confirmed a current, reliable public pricing schedule for this listing. Treat plan availability and any historical price as unverified until the provider confirms the active product and offer."
  },
  "surfer-seo": {
    "pricing": "Discovery from US$49/mo on annual billing; Standard from US$99/mo; Pro from US$182/mo",
    "sourceUrl": "https://surferseo.com/pricing/"
  },
  "taskade": {
    "pricing": "Free; Starter from US$6/mo annual equivalent; Pro US$10/mo; Business US$25/mo annual billing",
    "sourceUrl": "https://www.taskade.com/pricing"
  },
  "trello": {
    "pricing": "Free; Standard from US$5/user/mo; Premium US$10/user/mo; Enterprise from US$17.50/user/mo (annual US billing)",
    "sourceUrl": "https://trello.com/en/pricing?orgid=145"
  },
  "workato": {
    "pricing": "Enterprise quote-based pricing; contact Workato for a plan-specific quote",
    "sourceUrl": "https://www.workato.com/pricing"
  },
  "writesonic": {
    "pricing": "Starter from US$79/mo annual billing; Basic US$199/mo; Growth US$399/mo; Enterprise custom",
    "sourceUrl": "https://writesonic.com/pricing"
  },
  "zapier": {
    "pricing": "Free; Professional from US$19.99/mo; Team from US$69/mo; Enterprise custom (task limits apply)",
    "sourceUrl": "https://zapier.com/pricing"
  },
  "zapier-premium": {
    "pricing": "Duplicate legacy record; canonical pricing is shown on /tools/zapier",
    "sourceUrl": "https://zapier.com/pricing"
  },
  "n8n": {
    "pricing": "Self-hosted Community Edition free; cloud Starter from €20/mo annual billing; Pro from €50/mo annual billing; Business higher",
    "sourceUrl": "https://n8n.io/pricing/"
  },
  "v0": {
    "pricing": "Free; Plus US$30/user/mo; Business US$100/user/mo; Enterprise custom",
    "sourceUrl": "https://v0.app/pricing"
  }
}
