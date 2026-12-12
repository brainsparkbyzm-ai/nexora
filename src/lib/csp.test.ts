import { describe, expect, it } from "vitest"
import { buildEnforcedCsp, buildReportOnlyCsp } from "./csp"

const nonce = "c29tZS1yYW5kb20tbm9uY2U="

describe("buildEnforcedCsp", () => {
  it("enforces a per-request script nonce and retains the existing baseline", () => {
    const policy = buildEnforcedCsp(nonce)
    const scriptSrc = policy.split(";").find((d) => d.trim().startsWith("script-src"))

    expect(policy).toContain("object-src 'none'")
    expect(policy).toContain("base-uri 'self'")
    expect(policy).toContain("frame-ancestors 'none'")
    expect(scriptSrc).toContain("'nonce-" + nonce + "'")
    expect(scriptSrc).not.toContain("'unsafe-inline'")
    expect(scriptSrc).not.toContain("'unsafe-eval'")
  })

  it("rejects invalid nonce characters", () => {
    expect(() => buildEnforcedCsp("<bad-nonce>")).toThrow(/invalid csp nonce/i)
  })
})

describe("buildReportOnlyCsp", () => {
  it("adds the same request nonce without unsafe script exceptions", () => {
    const policy = buildReportOnlyCsp(nonce)
    const scriptSrc = policy
      .split(";")
      .find((directive) => directive.trim().startsWith("script-src"))

    expect(scriptSrc).toContain("'nonce-" + nonce + "'")
    expect(scriptSrc).not.toContain("'unsafe-inline'")
    expect(scriptSrc).not.toContain("'unsafe-eval'")
  })

  it("keeps the report endpoint and baseline directives", () => {
    const policy = buildReportOnlyCsp(nonce)

    expect(policy).toContain("object-src 'none'")
    expect(policy).toContain("base-uri 'self'")
    expect(policy).toContain("frame-ancestors 'none'")
    expect(policy).toContain("/api/security/csp-report")
  })

  it("rejects invalid nonce characters", () => {
    expect(() => buildReportOnlyCsp("<bad-nonce>")).toThrow(/invalid csp nonce/i)
  })
})
