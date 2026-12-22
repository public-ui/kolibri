import { parseReviewComment } from '../../../../scripts/visual-review/review-comment.mjs';
import { computeStatus } from '../../../../scripts/visual-review/review-status.mjs';

/** User names from the reviewers file: one per line, `@` optional, `#` starts a comment. */
export function parseReviewers(text) {
	return new Set(
		text
			.split('\n')
			.map((line) => line.replace(/#.*/, '').trim().replace(/^@/, '').toLowerCase())
			.filter(Boolean),
	);
}

/** Evaluates the comments of a merge request against the report; only listed reviewers count. */
export function evaluate(report, notes, reviewers) {
	const reviews = notes
		.filter((note) => !note.system && note.author?.username)
		.map((note) => ({
			author: note.author.username,
			data: parseReviewComment(note.body),
			// The status rules know repository roles; the list of reviewers stands in for write access.
			role: reviewers.has(note.author.username.toLowerCase()) ? 'write' : 'none',
			updatedAt: note.updated_at,
		}));
	const { state, description, status } = computeStatus(report, reviews);
	const ignored = [...new Set(reviews.filter((review) => review.data && review.role === 'none').map((review) => review.author))];
	const pending = Object.entries(status.items)
		.filter(([, item]) => item.state !== 'approved')
		.map(([key, item]) => `${item.state}: ${key}`);
	return { state, description, ignored, pending };
}
