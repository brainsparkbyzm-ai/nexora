const REPORT_ENDPOINT =
  "https://www.nexorahub.space/api/security/csp-report"

/**
 * Report-only policy used while CSP violations are being reviewed.
 * The nonce is per-request and only applies to script execution; the policy
 * deliberately does not permit unsafe-inline or unsafe-eval for scripts.
 */
export function buildReportOnlyCsp(nonce: string): string {
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(nonce)) {
    throw new Error("Invalid CSP nonce.")
  }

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
