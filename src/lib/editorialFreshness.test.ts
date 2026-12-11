import { describe, expect, it } from "vitest"
import { getReviewFreshness } from "./editorialFreshness"

describe("getReviewFreshness", () => {
	const referenceDate = new Date("2026-12-11T00:00:00.000Z")

	it("flags missing review dates", () => {
		expect(getReviewFreshness(null, referenceDate)).toBe("not-recorded")
		expect(getReviewFreshness(undefined, referenceDate)).toBe("not-recorded")
	})

	it("treats a recent information check as current", () => {
		expect(getReviewFreshness(new Date("2026-10-01T00:00:00.000Z"), referenceDate)).toBe("current")
	})

	it("flags information checks that are 90 days old or older", () => {
		expect(getReviewFreshness(new Date("2026-09-12T00:00:00.000Z"), referenceDate)).toBe("due")
		expect(getReviewFreshness(new Date("2026-01-01T00:00:00.000Z"), referenceDate)).toBe("due")
	})

	it("does not mark a future timestamp overdue", () => {
		expect(getReviewFreshness(new Date("2026-12-20T00:00:00.000Z"), referenceDate)).toBe("current")
	})
})
