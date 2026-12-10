import { apiError } from "@/lib/apiResponse"

/**
 * Reject cross-origin state-changing requests before they can use a browser
 * session cookie. SameSite=Lax remains enabled as a second, independent layer.
 */
export function enforceSameOriginMutation(request: Request): Response | null {
  const originHeader = request.headers.get("origin")
  if (!originHeader) {
    return apiError("A same-origin request is required.", 403)
  }

  let requestOrigin: string
  let suppliedOrigin: string

  try {
    requestOrigin = new URL(request.url).origin
    suppliedOrigin = new URL(originHeader).origin
  } catch {
    return apiError("Invalid request origin.", 403)
  }

  if (suppliedOrigin !== requestOrigin) {
    return apiError("Cross-origin request blocked.", 403)
  }

  const fetchSite = request.headers.get("sec-fetch-site")
  if (fetchSite && fetchSite !== "same-origin") {
    return apiError("Cross-site request blocked.", 403)
  }

  return null
}
