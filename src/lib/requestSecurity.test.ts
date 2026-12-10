import { describe, expect, it } from "vitest"
import { enforceSameOriginMutation } from "./requestSecurity"

describe("enforceSameOriginMutation", () => {
  it("accepts a same-origin browser mutation", () => {
    const request = new Request("https://www.nexorahub.space/api/articles", {
      method: "POST",
      headers: {
        origin: "https://www.nexorahub.space",
        "sec-fetch-site": "same-origin",
      },
    })

    expect(enforceSameOriginMutation(request)).toBeNull()
  })

  it("rejects a missing Origin header", () => {
    const request = new Request("https://www.nexorahub.space/api/articles", {
      method: "POST",
    })

    expect(enforceSameOriginMutation(request)?.status).toBe(403)
  })

  it("rejects cross-origin and sibling-subdomain requests", () => {
    const origins = [
      "https://evil.example",
      "https://nexorahub.space",
      "https://evil.nexorahub.space",
    ]

    for (const origin of origins) {
      const request = new Request("https://www.nexorahub.space/api/articles", {
        method: "POST",
        headers: { origin },
      })
      expect(enforceSameOriginMutation(request)?.status).toBe(403)
    }
  })

  it("rejects a request marked cross-site even if Origin is forged in a non-browser client", () => {
    const request = new Request("https://www.nexorahub.space/api/articles", {
      method: "POST",
      headers: {
        origin: "https://www.nexorahub.space",
        "sec-fetch-site": "cross-site",
      },
    })

    expect(enforceSameOriginMutation(request)?.status).toBe(403)
  })
})
