export type ReviewFreshness = "current" | "due" | "not-recorded"

const REVIEW_INTERVAL_DAYS = 90
const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000

/**
 * A recorded date is a timestamp for an editorial information check, not proof
 * of hands-on testing. After 90 days, display a visible recheck warning.
 */
export function getReviewFreshness(
	lastReviewedAt: Date | null | undefined,
	referenceDate = new Date(),
): ReviewFreshness {
	if (!lastReviewedAt || Number.isNaN(lastReviewedAt.getTime())) {
		return "not-recorded"
	}

	const ageInDays = Math.floor(
		(referenceDate.getTime() - lastReviewedAt.getTime()) / DAY_IN_MILLISECONDS,
	)

	if (ageInDays >= REVIEW_INTERVAL_DAYS) return "due"
	return "current"
}
