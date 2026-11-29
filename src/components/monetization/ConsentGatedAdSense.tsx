"use client"

import { useEffect, useState } from "react"

const CONSENT_KEY = "nexora_cookie_consent"
const CONSENT_VERSION = "1.0"

function hasAdvertisingConsent(): boolean {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY)
    if (!raw) return false
    const value = JSON.parse(raw)
    return value?.version === CONSENT_VERSION && value?.choice === "accepted"
  } catch {
    return false
  }
}

/** Load the AdSense SDK only after the visitor has explicitly accepted. */
export function ConsentGatedAdSense({ clientId }: { clientId: string }) {
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    const sync = () => setAllowed(hasAdvertisingConsent())
    sync()
    window.addEventListener("nexora-consent-change", sync)
    window.addEventListener("storage", sync)
    return () => {
      window.removeEventListener("nexora-consent-change", sync)
      window.removeEventListener("storage", sync)
    }
  }, [])

  useEffect(() => {
    if (!allowed || !clientId) return
    if (document.querySelector('script[data-nexora-adsense="true"]')) return
    const script = document.createElement("script")
    script.async = true
    script.crossOrigin = "anonymous"
    script.dataset.nexoraAdsense = "true"
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`
    document.head.appendChild(script)
  }, [allowed, clientId])

  return null
}
