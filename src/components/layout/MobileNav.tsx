"use client"

import Link from "next/link"
import { useEffect } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { X } from "lucide-react"
import { mobileNav } from "@/config/site"

/**
 * Full-screen mobile menu. Transform/opacity-only animation (GPU-friendly,
 * see docs/ARCHITECTURE.md §6), locks body scroll while open, closes on
 * overlay click, Escape, or navigation.
 */
export function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
	useEffect(() => {
		if (!open) return
		const previousOverflow = document.body.style.overflow
		const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
		document.body.style.overflow = "hidden"
		const focusable = () => Array.from(document.querySelectorAll<HTMLElement>("#nexora-mobile-nav a[href], #nexora-mobile-nav button:not([disabled])"))
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") onClose()
			if (e.key === "Tab") {
				const items = focusable()
				const first = items[0]
				const last = items[items.length - 1]
				if (!first || !last) return
				if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
				else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
			}
		}
		const initialFocus = window.setTimeout(() => focusable()[0]?.focus(), 0)
		window.addEventListener("keydown", onKeyDown)
		return () => {
			document.body.style.overflow = previousOverflow
			window.clearTimeout(initialFocus)
			window.removeEventListener("keydown", onKeyDown)
			previouslyFocused?.focus()
		}
	}, [open, onClose])

	return (
		<AnimatePresence>
			{open ? (
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					transition={{ duration: 0.24 }}
					id="nexora-mobile-nav"
					className="fixed inset-0 z-50 bg-nexora-bg/95 backdrop-blur-glass lg:hidden"
					role="dialog"
					aria-modal="true"
					aria-label="Mobile navigation"
					onClick={onClose}
				>
					<motion.div
						initial={{ opacity: 0, y: -12 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -12 }}
						transition={{ duration: 0.24 }}
						className="flex h-full flex-col gap-8 px-6 py-8"
						onClick={(e) => e.stopPropagation()}
					>
						<div className="flex justify-end">
							<button aria-label="Close menu" onClick={onClose} className="p-2 text-nexora-muted">
								<X size={24} aria-hidden="true" />
							</button>
						</div>
						<nav className="min-h-0 flex-1 flex flex-col gap-1 overflow-y-auto overscroll-contain pr-2" aria-label="Mobile">
							{mobileNav.map((item) => (
								<Link
									key={item.href}
									href={item.href}
									onClick={onClose}
									className="border-b border-nexora-border py-4 text-h4 text-nexora-text"
								>
									{item.label}
								</Link>
							))}
						</nav>
						<Link
							href="/newsletter"
							onClick={onClose}
							className="rounded-pill bg-nexora-blue px-5 py-3 text-center text-small font-semibold text-white"
						>
							Subscribe to the Newsletter
						</Link>
					</motion.div>
				</motion.div>
			) : null}
		</AnimatePresence>
	)
}
