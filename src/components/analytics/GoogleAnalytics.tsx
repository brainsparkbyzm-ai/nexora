"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"

const CONSENT_KEY = "nexora_cookie_consent"
const CONSENT_VERSION = "1.0"
const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID

declare global {
	interface Window {
		dataLayer?: unknown[][]
		gtag?: (...args: unknown[]) => void
	}
}

type ConsentEvent = CustomEvent<{ choice?: string }>

function readAnalyticsConsent(): boolean {
	try {
		const saved = localStorage.getItem(CONSENT_KEY)
		if (!saved) return false
		const parsed = JSON.parse(saved) as {
			version?: string
			choice?: string
		}
		return parsed.version === CONSENT_VERSION && parsed.choice === "accepted"
	} catch {
		return false
	}
}

export function GoogleAnalytics() {
	const pathname = usePathname()
	const [consented, setConsented] = useState(false)

	useEffect(() => {
		setConsented(readAnalyticsConsent())

		const handleConsentChange = (event: Event) => {
			const choice = (event as ConsentEvent).detail?.choice
			setConsented(choice === "accepted")
		}

		window.addEventListener("nexora-consent-change", handleConsentChange)
		return () => {
			window.removeEventListener("nexora-consent-change", handleConsentChange)
		}
	}, [])

	useEffect(() => {
		if (!measurementId || !consented) return

		window.dataLayer = window.dataLayer ?? []
		window.gtag = (...args: unknown[]) => {
			window.dataLayer?.push(args)
		}

		window.gtag("consent", "default", { analytics_storage: "denied" })

		if (!document.getElementById("nexora-ga4-script")) {
			const script = document.createElement("script")
			script.id = "nexora-ga4-script"
			script.async = true
			script.src =
				"https://www.googletagmanager.com/gtag/js?id=" +
				encodeURIComponent(measurementId)
			document.head.appendChild(script)
		}

		window.gtag("js", new Date())
		window.gtag("consent", "update", { analytics_storage: "granted" })
		window.gtag("config", measurementId, { send_page_view: false })

		return () => {
			window.gtag?.("consent", "update", { analytics_storage: "denied" })
		}
	}, [consented])

	useEffect(() => {
		if (!measurementId || !consented || !window.gtag) return
		window.gtag("event", "page_view", {
			page_path: pathname,
			page_location: window.location.href,
			page_title: document.title,
		})
	}, [pathname, consented])

	return null
}
