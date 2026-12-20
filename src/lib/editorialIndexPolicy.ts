/**
 * Articles created as a batch from one repeated template are temporarily
 * excluded from Google indexing and public editorial discovery until they
 * receive a substantive, individually researched rewrite.
 *
 * Pages remain reachable for existing readers and links. Their page metadata
 * uses noindex,follow; sitemap and archive queries omit them.
 */
export const quarantinedArticleSlugs = [
	"best-ai-agents-for-research-teams",
	"best-ai-agents-for-customer-support",
	"best-ai-agents-for-sales-prospecting",
	"best-ai-agents-for-coding-workflows",
	"best-ai-agents-for-personal-productivity",
	"best-ai-agents-for-data-analysis",
	"best-ai-agents-for-hr-teams",
	"best-ai-agents-for-ecommerce-operations",
	"best-ai-agents-for-small-business",
	"best-ai-agents-for-knowledge-management",
	"ai-automation-workflows-for-small-business",
	"ai-automation-workflows-for-marketing-teams",
	"ai-automation-workflows-for-sales-teams",
	"ai-automation-workflows-for-customer-onboarding",
	"ai-automation-workflows-for-finance-operations",
	"ai-automation-workflows-for-content-publishing",
	"ai-automation-workflows-for-meeting-follow-up",
	"ai-automation-workflows-for-ecommerce-orders",
	"ai-automation-workflows-for-data-quality",
	"ai-automation-workflows-with-zapier-make-n8n",
	"ai-productivity-tools-for-knowledge-workers",
	"ai-productivity-tools-for-students",
	"ai-productivity-tools-for-freelancers",
	"ai-productivity-tools-for-remote-teams",
	"ai-productivity-tools-for-writers",
	"ai-productivity-tools-for-project-managers",
	"ai-productivity-tools-for-small-business-owners",
	"ai-productivity-tools-for-meeting-management",
	"ai-productivity-tools-for-researchers",
	"ai-productivity-tools-for-personal-knowledge-management",
	"multi-agent-systems-for-business-processes",
	"multi-agent-systems-for-software-development",
	"multi-agent-systems-for-research",
	"multi-agent-systems-for-customer-support",
	"multi-agent-systems-or-single-agent",
	"multi-agent-systems-orchestration-patterns",
	"multi-agent-systems-memory-and-shared-state",
	"multi-agent-systems-evaluation-and-testing",
	"multi-agent-systems-security-and-permissions",
	"multi-agent-systems-for-workflow-automation",
] as const

const quarantinedArticleSlugSet = new Set<string>(quarantinedArticleSlugs)

export function isArticleIndexEligible(slug: string): boolean {
	return !quarantinedArticleSlugSet.has(slug)
}
