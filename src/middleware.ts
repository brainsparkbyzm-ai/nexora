import { NextResponse, type NextRequest } from "next/server"
import { jwtVerify } from "jose"
import { buildEnforcedCsp, buildReportOnlyCsp } from "@/lib/csp"
import {
  getAuthSecretKey,
  SESSION_COOKIE_NAME,
} from "@/lib/authConfig"

type SessionPayload = {
  sub: string
  email: string
  role: "ADMIN"
  userUpdatedAt: string
}

async function verifySession(
  token: string | undefined,
): Promise<SessionPayload | null> {
  if (!token) return null

  try {
    const { payload } = await jwtVerify(token, getAuthSecretKey())

    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      payload.role !== "ADMIN" ||
      typeof payload.userUpdatedAt !== "string" ||
      Number.isNaN(new Date(payload.userUpdatedAt).getTime())
    ) {
      return null
    }

    return {
      sub: payload.sub,
      email: payload.email,
      role: "ADMIN",
      userUpdatedAt: new Date(payload.userUpdatedAt).toISOString(),
    }
  } catch {
    return null
  }
}

function nextWithCspNonce(request: NextRequest) {
  // Generate one nonce per request. The enforced CSP must also carry it:
  // Next.js prefers Content-Security-Policy over Report-Only when parsing
  // the nonce for its streamed App Router scripts.
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64")
  const enforcedCsp = buildEnforcedCsp(nonce)
  const reportOnlyCsp = buildReportOnlyCsp(nonce)
  const requestHeaders = new Headers(request.headers)

  requestHeaders.set("x-nonce", nonce)
  requestHeaders.set("Content-Security-Policy", enforcedCsp)

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  })
  // Override the static baseline from next.config so both the response and
  // the policy Next sees during rendering contain the same nonce.
  response.headers.set("Content-Security-Policy", enforcedCsp)
  response.headers.set("Content-Security-Policy-Report-Only", reportOnlyCsp)

  return response
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const response = nextWithCspNonce(request)

  const isAdminLogin = pathname === "/admin/login"
  const isAdminPage =
    pathname === "/admin" || pathname.startsWith("/admin/")
  const isAdminApi =
    pathname === "/api/admin" || pathname.startsWith("/api/admin/")

  // The login page is public. It still receives a per-request CSP nonce.
  if (isAdminLogin) return response
  if (!isAdminPage && !isAdminApi) return response

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const session = await verifySession(token)

  if (!session) {
    if (isAdminApi) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 },
      )
    }

    // Only a same-origin pathname is ever placed in the next parameter.
    const loginUrl = new URL("/admin/login", request.url)
    loginUrl.searchParams.set("next", pathname)
    return NextResponse.redirect(loginUrl)
  }

  // The protected admin layout and all API authorization helpers also verify
  // the account, role and userUpdatedAt against PostgreSQL before serving data.
  return response
}

export const config = {
  matcher: [
    // Document routes receive a nonce; API and static asset paths are excluded.
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
    // Preserve the existing early gate for any admin API namespace.
    "/api/admin",
    "/api/admin/:path*",
  ],
}
