const REPORT_ENDPOINT =
  "https://www.nexorahub.space/api/security/csp-report"

function assertNonce(nonce: string): void {
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(nonce)) {
    throw new Error("Invalid CSP nonce.")
  }
}

/**
 * Minimal enforced policy. It protects script execution without changing the
 * existing image, style, font, connection or frame allowances while the
 * complete policy remains in Report-Only for compatibility review.
 */
export function buildEnforcedCsp(nonce: string): string {
  assertNonce(nonce)

  return [
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    `script-src 'self' 'nonce-${nonce}' https://www.googletagmanager.com https://pagead2.googlesyndication.com`,
  ].join("; ")
}

/**
 * Full Report-Only policy used to discover remaining dependencies.
 * In particular, unsafe-eval stays excluded so dynamic evaluation remains
 * visible in reports and is not silently permitted.
 */
export function buildReportOnlyCsp(nonce: string): string {
  assertNonce(nonce)

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    `script-src 'self' 'nonce-${nonce}' https://www.googletagmanager.com https://pagead2.googlesyndication.com`,
    "style-src 'self' 'unsafe-inline' https:",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https:",
    "connect-src 'self' https: wss:",
    "frame-src https://www.googletagmanager.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com",
    `report-uri ${REPORT_ENDPOINT}`,
    "report-to csp-endpoint",
    "upgrade-insecure-requests",
  ].join("; ")
}
