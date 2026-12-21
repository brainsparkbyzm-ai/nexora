import { describe, expect, it } from "vitest"

import {
  countArticleWords,
  isArticleIndexable,
  MIN_INDEXABLE_ARTICLE_WORDS,
} from "./editorialIndexPolicy"

describe("editorialIndexPolicy", () => {
  it("keeps articles at the minimum substantive length indexable", () => {
    const content = Array(MIN_INDEXABLE_ARTICLE_WORDS).fill("useful").join(" ")
    expect(countArticleWords(content)).toBe(MIN_INDEXABLE_ARTICLE_WORDS)
    expect(isArticleIndexable(content)).toBe(true)
  })

  it("does not promote very short articles into public discovery", () => {
    const content = Array(MIN_INDEXABLE_ARTICLE_WORDS - 1).fill("useful").join(" ")
    expect(isArticleIndexable(content)).toBe(false)
  })

  it("counts visible text rather than HTML markup or script/style content", () => {
    const content = `<h2>Useful heading</h2><p>${Array(249).fill("word").join(" ")}</p><script>hidden words</script><style>hidden words</style>`
    expect(countArticleWords(content)).toBe(251)
    expect(isArticleIndexable(content)).toBe(true)
  })

  it("handles empty content safely", () => {
    expect(countArticleWords("")).toBe(0)
    expect(isArticleIndexable("")).toBe(false)
  })
})
