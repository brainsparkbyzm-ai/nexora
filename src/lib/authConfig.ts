export const SESSION_COOKIE_NAME =
  process.env.AUTH_COOKIE_NAME || "nexora_session"

export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7
export const AUTH_SECRET_MIN_BYTES = 32

export function getAuthSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET
  const key = secret ? new TextEncoder().encode(secret) : null

  if (!key || key.byteLength < AUTH_SECRET_MIN_BYTES) {
    throw new Error(
      "AUTH_SECRET must contain at least 32 random bytes. Generate a new value with: openssl rand -base64 48",
    )
  }

  return key
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  }
}
