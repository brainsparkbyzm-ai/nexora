import { NextRequest, NextResponse } from "next/server"
import { enforceSameOriginMutation } from "@/lib/requestSecurity"
import { z } from "zod"
import { apiError, apiRateLimited } from "@/lib/apiResponse"
import { getClientIp } from "@/lib/rateLimit"
import {
  buildRateLimitKey,
  consumePersistentRateLimit,
} from "@/lib/persistentRateLimit"
import {
  authenticate,
  createSessionCookie,
} from "@/lib/auth"
import {
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
} from "@/lib/authConfig"

const loginSchema = z
  .object({
    email: z.string().trim().toLowerCase().email().max(254),
    password: z.string().min(1).max(128).refine((value) => Buffer.byteLength(value, "utf8") <= 128, "Password is too long."),
  })
  .strict()

export async function POST(request: NextRequest) {
  const originFailure = enforceSameOriginMutation(request)
  if (originFailure) return originFailure
  try {
    const ip = getClientIp(request.headers)
    const ipLimit = await consumePersistentRateLimit(
      buildRateLimitKey("auth-ip", ip),
      { windowMs: 60_000, limit: 8 },
    )

    if (!ipLimit.allowed) {
      return apiRateLimited(
        Math.max(1, Math.ceil((ipLimit.resetAt.getTime() - Date.now()) / 1000)),
      )
    }

    let body: unknown
    try {
      body = await request.json()
    } catch {
      return apiError("Invalid JSON body.")
    }

    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return apiError("Enter a valid email address and password.", 400)
    }

    // Hash the normalized email before using it as a persistent bucket key.
    const accountLimit = await consumePersistentRateLimit(
      buildRateLimitKey("auth-account", parsed.data.email),
      { windowMs: 15 * 60_000, limit: 5 },
    )

    if (!accountLimit.allowed) {
      return apiRateLimited(
        Math.max(
          1,
          Math.ceil((accountLimit.resetAt.getTime() - Date.now()) / 1000),
        ),
      )
    }

    const user = await authenticate(parsed.data.email, parsed.data.password)
    if (!user) {
      return apiError("Invalid email or password.", 401)
    }

    const token = await createSessionCookie({
      sub: user.id,
      email: user.email,
      role: user.role,
      userUpdatedAt: user.updatedAt.toISOString(),
    })

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    })

    response.cookies.set(
      SESSION_COOKIE_NAME,
      token,
      getSessionCookieOptions(),
    )

    return response
  } catch (error) {
    // Fail closed if the shared rate-limit database or authentication store fails.
    console.error("[auth] Login request failed", error)
    return apiError("Sign-in is temporarily unavailable. Please try again.", 503)
  }
}
