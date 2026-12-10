import { checkRateLimit, getClientIp } from "@/lib/rateLimit"

const MAX_REPORT_BYTES = 8 * 1024
const noContent = () => new Response(null, { status: 204 })

type RecordLike = Record<string, unknown>

function isRecord(value: unknown): value is RecordLike {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

async function readLimitedBody(request: Request): Promise<string | null> {
  const declaredLength = Number(request.headers.get("content-length") ?? "0")
  if (Number.isFinite(declaredLength) && declaredLength > MAX_REPORT_BYTES) {
    return null
  }

  const reader = request.body?.getReader()
  if (!reader) return null

  const chunks: Uint8Array[] = []
  let total = 0

  while (true) {
    const result = await reader.read()
    if (result.done) break

    total += result.value.byteLength
    if (total > MAX_REPORT_BYTES) {
      await reader.cancel()
      return null
    }

    chunks.push(result.value)
  }

  return Buffer.concat(chunks).toString("utf8")
}

function safeText(value: unknown, maxLength = 160): string | null {
  if (typeof value !== "string") return null
  const normalized = value.replace(/[\r\n\0]/g, "").trim()
  return normalized ? normalized.slice(0, maxLength) : null
}

function safeUri(value: unknown): string | null {
  const raw = safeText(value, 2_048)
  if (!raw) return null
  if (raw === "inline" || raw === "eval" || raw.startsWith("data:")) return raw.slice(0, 40)

  try {
    const parsed = new URL(raw)
    return (parsed.origin + parsed.pathname).slice(0, 300)
  } catch {
    return (raw.split(/[?#]/, 1)[0] ?? "").slice(0, 120)
  }
}

function reportRecords(payload: unknown): RecordLike[] {
  if (Array.isArray(payload)) {
    return payload.slice(0, 10).flatMap((item) => {
      if (!isRecord(item)) return []
      return isRecord(item.body) ? [item.body] : []
    })
  }

  if (!isRecord(payload)) return []
  if (isRecord(payload["csp-report"])) return [payload["csp-report"]]
  if (isRecord(payload.body)) return [payload.body]
  return [payload]
}

export async function POST(request: Request) {
  const ip = getClientIp(request.headers)
  const limit = checkRateLimit("csp-report:" + ip, {
    windowMs: 60_000,
    limit: 60,
  })
  if (!limit.allowed) return noContent()

  try {
    const body = await readLimitedBody(request)
    if (!body) return noContent()

    const payload: unknown = JSON.parse(body)
    for (const report of reportRecords(payload)) {
      const directive = safeText(
        report["effective-directive"] ??
          report.effectiveDirective ??
          report["violated-directive"],
      )
      const blockedUri = safeUri(report["blocked-uri"] ?? report.blockedURL)
      const documentUri = safeUri(report["document-uri"] ?? report.documentURL)
      const sourceFile = safeUri(report["source-file"] ?? report.sourceFile)
      const disposition = safeText(report.disposition, 24)

      if (directive || blockedUri || documentUri || sourceFile) {
        // Strip query strings and fragments before logging; never store raw reports.
        console.warn("[csp-report]", {
          directive,
          blockedUri,
          documentUri,
          sourceFile,
          disposition,
        })
      }
    }
  } catch {
    // Reporting must not disrupt site visitors or trigger browser retries.
  }

  return noContent()
}
