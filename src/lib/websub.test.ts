import { afterEach, describe, expect, it, vi } from "vitest"

import {
  getWebSubFeedUrl,
  notifyWebSubHub,
  WEBSUB_HUB_URL,
} from "./websub"

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("WebSub feed notifications", () => {
  it("publishes the canonical RSS feed URL to the public hub", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 202 }))
    vi.stubGlobal("fetch", fetchMock)

    await notifyWebSubHub()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe(WEBSUB_HUB_URL)
    expect(options.method).toBe("POST")
    expect(options.headers).toEqual({
      "Content-Type": "application/x-www-form-urlencoded",
    })

    const body = new URLSearchParams(String(options.body))
    expect(body.get("hub.mode")).toBe("publish")
    expect(body.get("hub.url")).toBe(
      "https://www.nexorahub.space/feed.xml",
    )
    expect(getWebSubFeedUrl()).toBe("https://www.nexorahub.space/feed.xml")
  })

  it("does not throw when the hub returns an error", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("unavailable", { status: 503 }),
    )
    vi.stubGlobal("fetch", fetchMock)
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {})

    await expect(notifyWebSubHub()).resolves.toBeUndefined()
    expect(warning).toHaveBeenCalled()
  })

  it("does not throw when the hub request fails", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("network unavailable"))
    vi.stubGlobal("fetch", fetchMock)
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {})

    await expect(notifyWebSubHub()).resolves.toBeUndefined()
    expect(warning).toHaveBeenCalled()
  })
})
