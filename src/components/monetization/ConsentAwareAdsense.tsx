"use client"

import { useEffect, useState } from "react"
import Script from "next/script"

const CONSENT_KEY = "nexora_cookie_consent"
const CONSENT_VERSION = "1.0"

type ConsentChoice = "accepted" | "rejected"

export function ConsentAwareAdsense({
	enabled,
	clientId,
	nonce,
}: {
	enabled: boolean
	clientId: string
	nonce?: string
}) {
	const [consented, setConsented] = useState(false)

	useEffect(() => {
		if (!enabled) return

		try {
			const saved = localStorage.getItem(CONSENT_KEY)
			if (saved) {
				const parsed = JSON.parse(saved)
				setConsented(
					parsed?.version === CONSENT_VERSION &&
						parsed?.choice === "accepted",
				)
			}
		} catch {
			setConsented(false)
		}

		const handleConsentChange = (event: Event) => {
			const choice = (event as CustomEvent<{ choice?: ConsentChoice }>).detail?.choice
			setConsented(choice === "accepted")
		}

		window.addEventListener("nexora-consent-change", handleConsentChange)
		return () => {
			window.removeEventListener("nexora-consent-change", handleConsentChange)
		}
	}, [enabled])

	if (!enabled || !consented) return null

	return (
		<Script
			nonce={nonce}
			id="nexora-adsense"
			async
			strategy="afterInteractive"
			crossOrigin="anonymous"
			src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`}
		/>
	)
}
