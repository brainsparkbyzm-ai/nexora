import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto"
import { z } from "zod/v3"
import * as newsletterRepo from "@/repositories/newsletterRepository"
import { sendEmail, newsletterWelcomeEmail } from "@/lib/email"
import { track } from "@/lib/analytics"
import { siteConfig } from "@/config/site"

export const subscribeSchema = z.object({
	email: z.string().email(),
	firstName: z.string().max(80).optional(),
})

export type SubscribeResult = {
	success: boolean
	message: string
	fieldErrors?: Record<string, string[] | undefined>
	alreadySubscribed?: boolean
}

function getUnsubscribeKey() {
	const secret = process.env.AUTH_SECRET
	if (!secret || secret.length < 16) {
		throw new Error("AUTH_SECRET must contain at least 16 characters to protect newsletter unsubscribe links.")
	}
	return createHash("sha256").update(secret).digest()
}

export function createUnsubscribeToken(email: string) {
	const iv = randomBytes(12)
	const cipher = createCipheriv("aes-256-gcm", getUnsubscribeKey(), iv)
	const ciphertext = Buffer.concat([
		cipher.update(email.trim().toLowerCase(), "utf8"),
		cipher.final(),
	])
	const tag = cipher.getAuthTag()
	return [iv, ciphertext, tag].map((part) => part.toString("base64url")).join(".")
}

function readUnsubscribeToken(token: string): string | null {
	const parts = token.split(".")
	if (parts.length !== 3 || parts.some((part) => !part || !/^[A-Za-z0-9_-]+$/.test(part))) return null

	try {
		const ivPart = parts[0]
		const ciphertextPart = parts[1]
		const tagPart = parts[2]
		if (!ivPart || !ciphertextPart || !tagPart) return null

		const iv = Buffer.from(ivPart, "base64url")
		const ciphertext = Buffer.from(ciphertextPart, "base64url")
		const tag = Buffer.from(tagPart, "base64url")
		if (iv.length !== 12 || tag.length !== 16 || ciphertext.length > 512) return null

		const decipher = createDecipheriv("aes-256-gcm", getUnsubscribeKey(), iv)
		decipher.setAuthTag(tag)
		const email = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8")
		return z.string().email().safeParse(email).success ? email : null
	} catch {
		return null
	}
}

export async function subscribeToNewsletter(
	input: unknown,
): Promise<SubscribeResult> {
	const parsed = subscribeSchema.safeParse(input)

	if (!parsed.success) {
		return {
			success: false,
			message: "Please enter a valid email address.",
			fieldErrors: parsed.error.flatten().fieldErrors,
		}
	}

	const email = parsed.data.email.trim().toLowerCase()
	const firstName = parsed.data.firstName
	const existing = await newsletterRepo.findSubscriberByEmail(email)

	if (existing) {
		return {
			success: true,
			alreadySubscribed: true,
			message: "You're already subscribed.",
		}
	}

	// Validate signing configuration before persisting a new subscription.
	// The application session system uses the same 16-character minimum.
	const token = createUnsubscribeToken(email)
	const unsubscribeUrl = new URL("/api/newsletter/unsubscribe", siteConfig.url)
	unsubscribeUrl.searchParams.set("token", token)

	await newsletterRepo.createSubscriber(email)

	let welcomeEmailSent = false
	try {
		const delivery = await sendEmail({
			to: email,
			subject: "Welcome to NEXORA",
			html: newsletterWelcomeEmail(firstName, unsubscribeUrl.toString()),
		})
		welcomeEmailSent = delivery.ok
	} catch {
		// Email delivery failure must not fail signup.
	}

	await track({
		name: "newsletter_signup",
		email,
	})

	return {
		success: true,
		message: welcomeEmailSent
			? "You're subscribed! Check your inbox for a welcome email."
			: "You're subscribed, but the welcome email could not be sent. Please try again later.",
	}
}

export function isValidUnsubscribeToken(token: string) {
	return readUnsubscribeToken(token) !== null
}

export async function unsubscribeFromNewsletterToken(token: string) {
	const email = readUnsubscribeToken(token)
	if (!email) return { success: false as const }

	await newsletterRepo.unsubscribeSubscriber(email)
	return { success: true as const }
}
