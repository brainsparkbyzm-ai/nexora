import { createHmac, timingSafeEqual } from "node:crypto"
import { z } from "zod"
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

function getUnsubscribeSecret() {
	const secret = process.env.AUTH_SECRET
	if (!secret || secret.length < 16) {
		throw new Error("AUTH_SECRET must contain at least 16 characters to sign newsletter unsubscribe links.")
	}
	return secret
}

export function createUnsubscribeToken(email: string) {
	const normalizedEmail = email.trim().toLowerCase()
	const encodedEmail = Buffer.from(normalizedEmail).toString("base64url")
	const signature = createHmac("sha256", getUnsubscribeSecret())
		.update(encodedEmail)
		.digest("base64url")
	return `${encodedEmail}.${signature}`
}

function readUnsubscribeToken(token: string): string | null {
	const [encodedEmail, signature, extra] = token.split(".")
	if (!encodedEmail || !signature || extra !== undefined) return null

	try {
		const expected = createHmac("sha256", getUnsubscribeSecret())
			.update(encodedEmail)
			.digest()
		const supplied = Buffer.from(signature, "base64url")
		if (supplied.length !== expected.length || !timingSafeEqual(expected, supplied)) return null

		const email = Buffer.from(encodedEmail, "base64url").toString("utf8")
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

	try {
		await sendEmail({
			to: email,
			subject: "Welcome to NEXORA",
			html: newsletterWelcomeEmail(firstName, unsubscribeUrl.toString()),
		})
	} catch {
		// Email delivery failure must not fail signup.
	}

	await track({
		name: "newsletter_signup",
		email,
	})

	return {
		success: true,
		message: "You're subscribed! Check your inbox for a welcome email.",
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
