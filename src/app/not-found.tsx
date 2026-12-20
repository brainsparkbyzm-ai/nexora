import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
	title: "Page Not Found",
	description: "The page you are looking for is unavailable. Explore NEXORA's AI guides and tool directory.",
	robots: {
		index: false,
		follow: true,
	},
}

export default function NotFound() {
	return (
		<section className="mx-auto flex w-full max-w-content flex-col items-center px-4 py-24 text-center sm:py-32">
			<div className="nexora-glass w-full max-w-2xl rounded-card border border-white/10 p-8 sm:p-12">
				<p className="text-caption font-semibold uppercase tracking-[0.18em] text-nexora-turquoise">
					404 · Page not found
				</p>

				<h1 className="nexora-glow-text mt-5 text-display text-nexora-text">
					This page is off the map.
				</h1>

				<p className="mx-auto mt-5 max-w-lg text-body leading-relaxed text-nexora-muted">
					The link may have changed, or the page may no longer be available.
					You can continue with the latest AI research, practical guides, and
					software profiles from NEXORA.
				</p>

				<nav aria-label="Helpful destinations" className="mt-8 flex flex-wrap justify-center gap-3">
					<Link
						href="/"
						className="nexora-button rounded-pill bg-nexora-blue px-6 py-3 text-small font-semibold text-white transition-opacity hover:opacity-90"
					>
						Go to homepage
					</Link>
					<Link
						href="/articles"
						className="nexora-button nexora-glass rounded-pill border border-nexora-border px-6 py-3 text-small font-semibold text-nexora-text transition-colors hover:border-nexora-turquoise/40"
					>
						Browse articles
					</Link>
					<Link
						href="/tools"
						className="nexora-button nexora-glass rounded-pill border border-nexora-border px-6 py-3 text-small font-semibold text-nexora-text transition-colors hover:border-nexora-turquoise/40"
					>
						Explore AI tools
					</Link>
				</nav>
			</div>
		</section>
	)
}
