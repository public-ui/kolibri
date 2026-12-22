import type { Report } from './types';

/**
 * The review data of a page that is opened from the file system (@public-ui/visual-review-gitlab):
 * a script next to the page defines it, because such a page cannot fetch a report.
 */
interface EmbeddedReview {
	report: Report;
	/** Where the page can be found, linked in the reviewer comment. */
	pageUrl: string;
	/** The merge request the review belongs to. */
	requestUrl: string;
}

declare global {
	interface Window {
		__VISUAL_REVIEW__?: EmbeddedReview;
	}
}

export const EMBEDDED = window.__VISUAL_REVIEW__ ?? null;

/** What the host of the repository calls the request under review. */
export const REQUEST_NAME = EMBEDDED ? 'merge request' : 'pull request';
