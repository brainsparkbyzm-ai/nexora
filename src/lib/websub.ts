import { siteConfig } from "@/config/site"

export const WEBSUB_HUB_URL = "https://pubsubhubbub.appspot.com/"

export function getWebSubFeedUrl(): string {
  return new URL("/feed.xml", siteConfig.url).toString()
}

/**
 * Notify the public WebSub hub that NEXORA's RSS feed changed.
 * The hub notification is best-effort: it must never prevent an article
 * from being published or updated.
 */
export async function notifyWebSubHub(): Promise<void> {
  const body = new URLSearchParams({
    "hub.mode": "publish",
    "hub.url": getWebSubFeedUrl(),
  })

  try {
    const response = await fetch(WEBSUB_HUB_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    })

    if (!response.ok) {
      console.warn(
        "[WebSub] Feed notification was rejected by the hub:",
        response.status,
      )
    }
  } catch (error) {
    console.warn("[WebSub] Feed notification failed:", error)
  }
}
