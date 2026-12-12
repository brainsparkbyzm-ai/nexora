"use client"

import { useState, type FormEvent } from "react"
import { cx } from "@/lib/utils"

export function NewsletterForm({
	placement,
	className,
}: {
	placement: "homepage" | "article" | "category" | "footer" | "page"
	className?: string
}) {
	const [email, setEmail] = useState("")
	const [status, setStatus] = useState<"idle" | "loading" | "success" | "error" | "duplicate">("idle")
	const [feedback, setFeedback] = useState("")

	async function onSubmit(e: FormEvent) {
		e.preventDefault()
		setStatus("loading")
		setFeedback("")
		try {
			const res = await fetch("/api/newsletter/subscribe", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email, source: placement }),
			})
			const response = await res.json()
			const data = response && typeof response === "object" && response.data && typeof response.data === "object"
				? response.data
				: null
			const apiMessage =
				typeof response?.error?.message === "string"
					? response.error.message
					: typeof data?.message === "string"
						? data.message
						: "Something went wrong. Please try again."

			if (!res.ok || response?.ok !== true) {
				setFeedback(apiMessage)
				setStatus("error")
				return
			}
			if (data?.status === "already_subscribed") {
				setFeedback(apiMessage)
				setStatus("duplicate")
				return
			}
			if (data?.status !== "subscribed") {
				setFeedback("We could not confirm your subscription. Please try again later.")
				setStatus("error")
				return
			}
			setFeedback(apiMessage)
			setStatus("success")
		} catch {
			setFeedback("We couldn't reach the newsletter service. Please try again.")
			setStatus("error")
		}
	}

	if (status === "success") {
		return <p role="status" aria-live="polite" className={cx("text-small text-nexora-cyan", className)}>{feedback}</p>
	}

	return (
		<form onSubmit={onSubmit} className={cx("flex w-full max-w-sm flex-col gap-2", className)}>
			<label htmlFor={`newsletter-email-${placement}`} className="sr-only">
				Email address
			</label>
			<div className="flex gap-2">
				<input
					id={`newsletter-email-${placement}`}
					type="email"
					required
					autoComplete="email"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					placeholder="you@company.com"
					aria-invalid={status === "error"}
					aria-describedby={status === "error" || status === "duplicate" ? `newsletter-feedback-${placement}` : undefined}
					className="min-w-0 flex-1 rounded-md border border-nexora-border bg-nexora-surface px-3 py-2.5 text-small text-nexora-text placeholder:text-nexora-muted-2 focus:border-nexora-blue"
				/>
				<button
					type="submit"
					disabled={status === "loading"}
					className="shrink-0 rounded-md bg-nexora-blue px-4 py-2.5 text-caption font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
				>
					{status === "loading" ? "Subscribing…" : "Subscribe"}
				</button>
			</div>
			{status === "duplicate" || status === "error" ? (
				<p id={`newsletter-feedback-${placement}`} role="status" aria-live="polite" className={cx("text-caption", status === "error" ? "text-nexora-danger" : "text-nexora-muted")}>{feedback}</p>
			) : null}
		</form>
	)
}
