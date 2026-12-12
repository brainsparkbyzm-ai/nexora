import { describe, expect, it } from "vitest"
import { buildReportOnlyCsp } from "./csp"

describe("buildReportOnlyCsp", () => {
  it("adds a per-request nonce to script-src without unsafe script exceptions", () => {
    const policy = buildReportOnlyCsp("c29tZS1yYW5kb20tbm9uY2U=")
    const scriptSrc = policy
      .split(";")
      .find((directive) => directive.trim().startsWith("script-src"))

    expect(scriptSrc).toContain("'nonce-c29tZS1yYW5kb20tbm9uY2U='")
    expect(scriptSrc).not.toContain("'unsafe-inline'")
    expect(scriptSrc).not.toContain("'unsafe-eval'")
  })

  it("keeps the report endpoint and baseline directives", () => {
    const policy = buildReportOnlyCsp("YW5vdGhlci1ub25jZQ==")

    expect(policy).toContain("object-src 'none'")
    expect(policy).toContain("base-uri 'self'")
    expect(policy).toContain("frame-ancestors 'none'")
    expect(policy).toContain("/api/security/csp-report")
  })

  it("rejects invalid nonce characters", () => {
    expect(() => buildReportOnlyCsp("<bad-nonce>")).toThrow(/invalid csp nonce/i)
  })
})
