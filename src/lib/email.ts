import { Resend } from "resend"

/**
 * Transactional email abstraction. All application code sends mail through
 * `sendEmail()` below; only this file knows about the concrete provider.
 */

export type SendEmailInput = {
	to: string
	subject: string
	html: string
}

export async function sendEmail(input: SendEmailInput): Promise<{ ok: boolean; error?: string }> {
	const provider = process.env.EMAIL_PROVIDER || "resend"
	const apiKey = process.env.EMAIL_API_KEY
	const from = process.env.EMAIL_FROM?.trim()

	if (!apiKey || !from) {
		const missing = [!apiKey ? "EMAIL_API_KEY" : null, !from ? "EMAIL_FROM" : null]
			.filter(Boolean)
			.join(" and ")
		console.warn(`[email:${provider}] not sent: ${missing} is not configured.`)
		return { ok: false, error: `Email delivery is not configured: ${missing}.` }
	}

	try {
		switch (provider) {
			case "resend": {
				// Resend 6 retains the existing emails.send API used by the newsletter service.
const resend = new Resend(apiKey)
				const result = await resend.emails.send({ from, to: input.to, subject: input.subject, html: input.html })
				if (result.error) return { ok: false, error: result.error.message }
				return { ok: true }
			}
			default:
				throw new Error(`Unsupported EMAIL_PROVIDER: ${provider}`)
		}
	} catch (error) {
		console.error("sendEmail failed", error)
		return { ok: false, error: error instanceof Error ? error.message : "unknown error" }
	}
}

export function newsletterWelcomeEmail(firstName?: string | null, unsubscribeUrl?: string): string {
	const safeName = firstName?.replace(/[&<>"']/g, (char) => ({
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		'"': "&quot;",
		"'": "&#39;",
	})[char] ?? char)
	const greeting = safeName ? `Hi ${safeName},` : "Hi,"
	const unsubscribe = unsubscribeUrl
		? `<p style="color:#93a0b4;font-size:13px">You can <a href="${unsubscribeUrl}">unsubscribe from NEXORA emails</a> at any time.</p>`
		: ""
	return `
		<div style="font-family:sans-serif;max-width:520px;margin:0 auto">
			<h1 style="font-size:20px">${greeting}</h1>
			<p>Thanks for subscribing to NEXORA. You'll get our best AI agent, automation, and tool coverage in your inbox.</p>
			${unsubscribe}
		</div>
	`
}
