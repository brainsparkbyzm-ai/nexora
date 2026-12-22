import sanitizeHtmlLib from "sanitize-html"

function decodeHeadingText(value: string): string {
	return value
		.replace(/<[^>]*>/g, " ")
		.replace(/&nbsp;/gi, " ")
		.replace(/&amp;/gi, "&")
		.replace(/&lt;/gi, "<")
		.replace(/&gt;/gi, ">")
		.replace(/&quot;/gi, '"')
		.replace(/&#39;|&apos;/gi, "'")
		.replace(/&#(\d+);/g, (_match, code: string) => {
			const point = Number(code)
			return point > 0 && point <= 0x10ffff
				? String.fromCodePoint(point)
				: " "
		})
		.replace(/&#x([\da-f]+);/gi, (_match, code: string) => {
			const point = Number.parseInt(code, 16)
			return point > 0 && point <= 0x10ffff
				? String.fromCodePoint(point)
				: " "
		})
		.replace(/\s+/g, " ")
		.trim()
}

function createHeadingId(text: string): string {
	return text
		.normalize("NFKD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.replace(/&/g, " and ")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
}

function addSafeHeadingIds(html: string, sourceHtml: string): string {
	const sourceHeadingIds = Array.from(
		sourceHtml.matchAll(/<h[23]\b([^>]*)>/gi),
	).map((match) => {
		const idMatch = (match[1] ?? "").match(/\bid\s*=\s*(["'])(.*?)\1/i)
		return idMatch?.[2] ?? ""
	})

	const usedIds = new Map<string, number>()
	const oldToNewIds = new Map<string, string>()
	let headingIndex = 0

	const withIds = html.replace(
		/<h([23])\b([^>]*)>([\s\S]*?)<\/h\1>/gi,
		(_match, level: string, attributes: string, inner: string) => {
			const headingText = decodeHeadingText(inner)
			const baseId = createHeadingId(headingText) || `section-${headingIndex + 1}`
			const occurrence = (usedIds.get(baseId) ?? 0) + 1
			usedIds.set(baseId, occurrence)
			const id = occurrence === 1 ? baseId : `${baseId}-${occurrence}`

			const oldId = sourceHeadingIds[headingIndex]
			if (oldId) oldToNewIds.set(oldId, id)
			headingIndex += 1

			return `<h${level}${attributes} id="${id}">${inner}</h${level}>`
		},
	)

	if (oldToNewIds.size === 0) return withIds

	return withIds.replace(
		/\bhref=(["'])#([^"']+)\1/gi,
		(match, quote: string, oldId: string) => {
			const newId = oldToNewIds.get(oldId)
			return newId ? `href=${quote}#${newId}${quote}` : match
		},
	)
}

/**
 * Server-side editorial HTML sanitizer.
 *
 * sanitize-html uses a Node-native parser rather than a DOM implementation,
 * avoiding jsdom's ESM loader path in Vercel's Node 24 Lambda runtime.
 * The allow-list is intentionally explicit; unsafe tags, attributes, URL
 * schemes, inline styles and third-party embeds are not retained.
 */
export function sanitizeHtml(html: string): string {
	if (!html) return ""

	const sanitized = sanitizeHtmlLib(html, {
		allowedTags: [
			"p", "br", "hr",
			"h2", "h3", "h4",
			"strong", "b", "em", "i", "u", "s", "mark", "sub", "sup",
			"ul", "ol", "li",
			"a", "img", "figure", "figcaption",
			"blockquote", "code", "pre",
			"table", "thead", "tbody", "tr", "th", "td",
			"span", "div",
		],
		allowedAttributes: {
			a: ["href", "target", "rel", "title"],
			img: ["src", "alt", "title", "width", "height", "loading"],
			span: ["class"],
			div: ["class"],
		},
		allowedSchemes: ["http", "https", "mailto"],
		allowedSchemesByTag: {
			a: ["http", "https", "mailto"],
			img: ["http", "https"],
		},
		allowedSchemesAppliedToAttributes: ["href", "src"],
		allowProtocolRelative: false,
		disallowedTagsMode: "discard",
	})

	return addSafeHeadingIds(sanitized, html)
}
