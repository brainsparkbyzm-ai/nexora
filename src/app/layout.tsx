import "@/styles/globals.css"
import "@/styles/responsive-polish.css"
import type { Metadata } from "next"

import { Header } from "@/components/layout/Header"
import { Footer } from "@/components/layout/Footer"
import CookieConsent from "@/components/monetization/CookieConsent"
import { ConsentAwareAdsense } from "@/components/monetization/ConsentAwareAdsense"
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics"

import { siteConfig } from "@/config/site"
import {
	buildMetadata,
	organizationSchema,
	websiteSchema,
	serializeJsonLd,
} from "@/lib/seo"

import { getSiteSettings } from "@/services/settingsService"

const baseMetadata = buildMetadata({
	title: siteConfig.seoDefaults.defaultTitle,
	description: siteConfig.seoDefaults.defaultDescription,
	path: "/",
})

export const metadata: Metadata = {
	...baseMetadata,
	alternates: {
		...baseMetadata.alternates,
		types: {
			"application/rss+xml": "/feed.xml",
		},
	},
	title: {
		default: siteConfig.seoDefaults.defaultTitle,
		template: siteConfig.seoDefaults.titleTemplate,
	},
	metadataBase: new URL(siteConfig.url),
	formatDetection: {
		telephone: false,
	},
}

const envAdsEnabled = process.env.ADS_ENABLED === "true"
const adsenseClientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID

export default async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>) {
	const settings = await getSiteSettings()

	const adsEnabled =
		envAdsEnabled &&
		Boolean(settings?.adsEnabled) &&
		Boolean(adsenseClientId)

	return (
		<html lang="en">
			<body className="min-h-screen bg-nexora-bg font-sans text-nexora-text antialiased">
				{/* Structured Data */}
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: serializeJsonLd(organizationSchema()),
					}}
				/>


				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: serializeJsonLd(websiteSchema()),
					}}
				/>

				{/* Skip Link */}
				<a
					href="#main-content"
					className="
						sr-only
						focus:not-sr-only
						focus:fixed
						focus:left-4
						focus:top-4
						focus:z-[100]
						focus:rounded-md
						focus:bg-nexora-surface
						focus:px-4
						focus:py-2
						focus:text-nexora-text
						focus:shadow-lg
					"
				>
					Skip to content
				</a>

				{/* Header */}
				<Header />

				{/* Main Content */}
				<main
					id="main-content"
					className="nexora-page"
				>
					{children}
				</main>

				{/* Footer */}
				<Footer />

				{/* Optional GA4 loads only after analytics consent is granted. */}
				<GoogleAnalytics />

				{/* Cookie Consent */}
				<CookieConsent />

				{/* Google AdSense: load only after explicit non-essential consent. */}
				<ConsentAwareAdsense enabled={adsEnabled} clientId={adsenseClientId ?? ""} />
			</body>
		</html>
	)
}
