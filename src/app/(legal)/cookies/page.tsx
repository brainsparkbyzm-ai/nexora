import type { Metadata } from "next"
import Link from "next/link"
import { buildMetadata } from "@/lib/seo"

export const metadata: Metadata = {
	...buildMetadata({
		title: "Cookie Policy",
		description: "How NEXORA uses cookies and similar technologies for functionality, analytics, and advertising.",
		path: "/cookies",
	}),
	robots: { index: false, follow: true },
}

export default function CookiePolicyPage() {
	return (
		<div className="prose-nexora mx-auto w-full max-w-article px-4 py-16">
			<h1>Cookie Policy</h1>

			<p>
				<strong>Last updated: December 11, 2026</strong>
			</p>

			<p>
				This Cookie Policy explains how NEXORA ("NEXORA," "we," "us,"
				or "our") uses cookies and similar technologies when you visit
				our website.
			</p>

			<h2>1. What Are Cookies?</h2>

			<p>
				Cookies are small text files that may be stored on your device
				when you visit a website. They can help websites operate
				properly, remember preferences, understand usage, and provide
				relevant services.
			</p>

			<h2>2. How NEXORA Uses Cookies and Similar Technologies</h2>
			<p>NEXORA stores a consent choice in your browser's local storage under a site-specific setting. The choice is either to accept or reject non-essential analytics and advertising technologies. You can reopen Privacy settings from the site interface and change your choice.</p>
			<h3>Essential website operation</h3>
			<p>Essential application and security functions may use browser storage, session cookies or server-side processing needed to operate the site, protect forms and maintain authorised sessions.</p>
			<h3>Analytics</h3>
			<p>Google Analytics is loaded only when a measurement ID is configured and you have accepted non-essential technologies. Separately, the website records selected page views, article views, searches and affiliate-link clicks in its own server-side analytics store.</p>
			<h3>Advertising</h3>
			<p>Google AdSense is loaded only when advertising is enabled, an AdSense client ID is configured and you have accepted non-essential technologies. If those settings are absent or you reject non-essential technologies, the corresponding advertising script is not loaded by the site.</p>

			<h2>3. Third-Party Cookies</h2>

			<p>
				Some cookies may be placed by third-party services that appear
				on or support NEXORA. These may include analytics providers,
				advertising providers, security services, or other integrated
				services.
			</p>

			<p>
				Third parties may process information collected through their
				cookies according to their own privacy policies.
			</p>

			<h2>4. Advertising and Google AdSense</h2>

			<p>
				If NEXORA uses Google AdSense, Google and its advertising
				partners may use cookies or similar technologies to serve and
				measure advertisements.
			</p>

			<p>
				Where applicable, users may manage personalized advertising
				preferences through Google's available advertising controls.
			</p>

			<h2>5. Your Cookie Choices</h2>
			<p>Use the Privacy settings control on the website to accept or reject non-essential technologies. Your choice is saved in this browser's local storage. Clearing browser storage, using a different browser or device, or changing the consent version may cause the choice to be requested again.</p>
			<p>You can also manage or delete cookies and local storage through your browser settings. Blocking essential technologies may affect site functionality.</p>

			<h2>6. Consent</h2>
			<p>The consent interface offers separate actions to accept non-essential technologies or reject them. Analytics and advertising scripts that depend on consent are not loaded before acceptance. This description reflects the website's current implementation and is not a statement that every third-party cookie is controlled by the site.</p>

			<h2>7. Changes to This Cookie Policy</h2>

			<p>
				We may update this Cookie Policy when our technologies, services,
				or legal requirements change. When we make changes, we will
				update the "Last updated" date at the top of this page.
			</p>

			<h2>8. Contact</h2>

			<p>
				If you have questions about our use of cookies, please visit
				our <Link href="/contact">Contact page</Link>.
			</p>

			<p>
				For information about how NEXORA handles personal information,
				please see our <Link href="/privacy">Privacy Policy</Link>.
			</p>
		</div>
	)
}
