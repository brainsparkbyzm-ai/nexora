import { NextResponse, type NextRequest } from "next/server"
import { jwtVerify } from "jose"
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

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isAdminLogin = pathname === "/admin/login"
  const isAdminPage =
    pathname === "/admin" || pathname.startsWith("/admin/")
  const isAdminApi =
    pathname === "/api/admin" || pathname.startsWith("/api/admin/")

  // Keep the login page reachable even when the configured secret is invalid.
  if (isAdminLogin) return NextResponse.next()
  if (!isAdminPage && !isAdminApi) return NextResponse.next()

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
  return NextResponse.next()
}

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    "/api/admin",
    "/api/admin/:path*",
  ],
}
