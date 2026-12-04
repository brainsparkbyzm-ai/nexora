import { prisma } from "@/lib/prisma"
import { siteConfig } from "@/config/site"

export const revalidate = 300

const redirectedArticleSlugs = [
  "chatgpt-review-2026-is-chatgpt-still-worth-paying-for",
  "zapier-vs-make-vs-n8n-which-automation-platform-is-best",
  "claude-review-2026-is-it-better-than-chatgpt",
  "measure-ai-productivity-roi",
]

function xml(value: string) {
  return value.replace(/[<>&'"]/g, (char) => ({
    "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;",
  })[char] ?? char)
}

export async function GET() {
  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED", slug: { notIn: redirectedArticleSlugs } },
    orderBy: { publishedAt: "desc" },
    take: 50,
    select: { title: true, excerpt: true, slug: true, publishedAt: true, updatedAt: true },
  })

  const items = articles.map((article) => {
    const url = new URL(`/articles/${article.slug}`, siteConfig.url).toString()
    const date = (article.publishedAt ?? article.updatedAt).toUTCString()
    return `<item><title>${xml(article.title)}</title><link>${xml(url)}</link><guid isPermaLink="true">${xml(url)}</guid><description>${xml(article.excerpt)}</description><pubDate>${date}</pubDate></item>`
  }).join("")

  const feed = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>NEXORA — AI, Agents &amp; Automation</title><link>${xml(siteConfig.url)}</link><description>Practical AI agent, automation, software and productivity guides from NEXORA.</description><language>en</language><lastBuildDate>${new Date().toUTCString()}</lastBuildDate>${items}</channel></rss>`

  return new Response(feed, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  })
}
