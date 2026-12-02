import Link from "next/link"
import { cx } from "@/lib/utils"

const controlClass =
	"inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-nexora-border px-3 py-2 text-caption text-nexora-muted transition-colors hover:border-nexora-blue hover:text-nexora-text"

const disabledClass =
	"inline-flex min-h-11 min-w-11 cursor-not-allowed items-center justify-center rounded-md border border-nexora-border px-3 py-2 text-caption text-nexora-muted opacity-40"

export function Pagination({
	basePath,
	page,
	pageSize,
	total,
}: {
	basePath: string
	page: number
	pageSize: number
	total: number
}) {
	const totalPages = Math.max(1, Math.ceil(total / pageSize))
	if (totalPages <= 1) return null

	const hrefFor = (p: number) =>
		p === 1
			? basePath
			: `${basePath}${basePath.includes("?") ? "&" : "?"}page=${p}`

	return (
		<nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
			{page <= 1 ? (
				<span aria-disabled="true" className={disabledClass}>
					Previous
				</span>
			) : (
				<Link href={hrefFor(page - 1)} className={controlClass}>
					Previous
				</Link>
			)}
			<span aria-current="page" className="px-3 py-2 text-caption text-nexora-muted">
				Page {page} of {totalPages}
			</span>
			{page >= totalPages ? (
				<span aria-disabled="true" className={disabledClass}>
					Next
				</span>
			) : (
				<Link href={hrefFor(page + 1)} className={controlClass}>
					Next
				</Link>
			)}
		</nav>
	)
}
