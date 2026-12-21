/**
 * Internal editorial gate for public article discovery.
 *
 * This is a conservative NEXORA publishing safeguard, not a Google word-count
 * rule. Articles below 250 visible words stay reachable and crawlable, but are
 * not promoted in public archives, feeds or the sitemap and receive noindex.
 * Editors can restore them by adding substantive, original content.
 */
export const MIN_INDEXABLE_ARTICLE_WORDS = 250

export function countArticleWords(content: string): number {
  const text = content
    .replace(/<script[\\s\\S]*?<\\/script>/gi, " ")
    .replace(/<style[\\s\\S]*?<\\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\\s+/g, " ")
    .trim()

  return text.match(/[\\p{L}\\p{N}][\\p{L}\\p{N}'’-]*/gu)?.length ?? 0
}

export function isArticleIndexable(content: string): boolean {
  return countArticleWords(content) >= MIN_INDEXABLE_ARTICLE_WORDS
}
