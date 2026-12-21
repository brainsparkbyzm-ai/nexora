import { prisma } from "@/lib/prisma"
import { siteConfig } from "@/config/site"
import { isArticleIndexable } from "@/lib/editorialIndexPolicy"

export const revalidate = 300

const redirectedArticleSlugs = [
  "chatgpt-review-2026-is-chatgpt-still-worth-paying-for",
  "zapier-vs-make-vs-n8n-which-automation-platform-is-best",
  "claude-review-2026-is-it-better-than-chatgpt",
  "measure-ai-productivity-roi",
]

const webSubHubUrl = "https://pubsubhubbub.appspot.com/"

function xml(value: string) {
  return value.replace(/[<>&'"]/g, (char) => ({
    "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;",
  })[char] ?? char)
}

export async function GET() {
  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED", slug: { notIn: redirectedArticleSlugs } },
    orderBy: { publishedAt: "desc" },
    take: 250,
    select: { title: true, excerpt: true, slug: true, content: true, publishedAt: true, updatedAt: true },
  })

  const indexableArticles = articles.filter((article) => isArticleIndexable(article.content)).slice(0, 50)
  const newsroomPublishedAt = new Date("2026-12-20T00:00:00.000Z")
  const newsroomUrl = new URL("/news/anthropic-next-opus-pretraining-safeguards", siteConfig.url).toString()
  const newsroomItem = `<item><title>${xml("Anthropic Will Block Some LLM Pretraining Research in Its Next Opus Model")}</title><link>${xml(newsroomUrl)}</link><guid isPermaLink="true">${xml(newsroomUrl)}</guid><description>${xml("Anthropic says its next Opus model will block selected LLM pretraining research requests. The restriction is planned for a future release, not current models.")}</description><pubDate>${newsroomPublishedAt.toUTCString()}</pubDate><atom:updated>${newsroomPublishedAt.toISOString()}</atom:updated></item>`
  const items = indexableArticles.map((article) => {
    const url = new URL(`/articles/${article.slug}`, siteConfig.url).toString()
    const date = (article.publishedAt ?? article.updatedAt).toUTCString()
    return `<item><title>${xml(article.title)}</title><link>${xml(url)}</link><guid isPermaLink="true">${xml(url)}</guid><description>${xml(article.excerpt)}</description><pubDate>${date}</pubDate><atom:updated>${article.updatedAt.toISOString()}</atom:updated></item>`
  }).join("")

  const feedUrl = new URL("/feed.xml", siteConfig.url).toString()
  const latestUpdatedAt = indexableArticles.reduce(
    (latest, article) =>
      article.updatedAt > latest ? article.updatedAt : latest,
    newsroomPublishedAt,
  )

  const feed = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>NEXORA — AI, Agents &amp; Automation</title><link>${xml(siteConfig.url)}</link><description>Source-verified AI news, practical AI agent and automation coverage, software research and productivity guides from NEXORA.</description><language>en</language><atom:link href="${xml(feedUrl)}" rel="self" type="application/rss+xml"/><atom:link href="${xml(webSubHubUrl)}" rel="hub"/><lastBuildDate>${latestUpdatedAt.toUTCString()}</lastBuildDate>${newsroomItem}${items}</channel></rss>`

  return new Response(feed, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
    },
  })
}
