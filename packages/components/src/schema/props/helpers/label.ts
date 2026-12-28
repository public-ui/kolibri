import type { LabelLangSegmentsPropType, LabelSegment } from '../label/label';

/**
 * This is a regular expression that matches all readable characters.
 *
 * Interesting: https://stackoverflow.com/questions/150033/regular-expression-to-match-non-english-characters
 */
const READABLE_CHARS = /[a-zA-Z0-9äöüÄÖÜß]/g;

/**
 * This is a regular expression that matches only numbers.
 */
const ONLY_NUMBERS = /^\d+$/;

/**
 * This function counts the number of readable characters in a string.
 * @param str The string to count.
 * @returns The number of readable characters.
 */
function countReadableChars(str: string): number {
	return typeof str === 'string' ? str.match(READABLE_CHARS)?.length || 0 : 0;
}

/**
 * This function checks if a string has at least a certain number of readable characters.
 * @param str The string to check.
 * @param min The minimum number of readable characters.
 * @returns True if the string has at least the minimum number of readable characters, false otherwise.
 */
export function hasEnoughReadableChars(str: string, min = 1): boolean {
	return countReadableChars(str) >= min;
}

/**
 * This function checks if a string contains only numbers.
 * @param str The string to check.
 * @returns True if the string contains only numbers, false otherwise.
 */
export function containsOnlyNumbers(str: string): boolean {
	return ONLY_NUMBERS.test(str);
}

/**
 * Trims a label value and returns it as a single string.
 *
 * - If `label` is a string, leading and trailing whitespace is removed.
 * - If `label` is an array of label segments,  all segments are concatenated
 * and leading and trailing whitespace is removed.
 * - `undefined` becomes the empty string, so call sites with an optional label
 * do not need a guard.
 *
 * @param label The label value as a LabelPropType (string or an array of label segments).
 * @returns The normalized label as a trimmed string.
 */
export function trimLabel(label: LabelLangSegmentsPropType | undefined): string {
	if (typeof label === 'string') {
		return label.trim();
	}
	if (Array.isArray(label)) {
		return label
			.map((item) => item.text)
			.join('')
			.trim();
	}
	return '';
}

export function isLabelSegment(value: unknown): value is LabelSegment {
	if (typeof value !== 'object' || value === null) {
		return false;
	}

	const v = value as Record<string, unknown>;
	const keys = Object.keys(v);

	// only text & lang are allowed
	if (!keys.every((k) => k === 'text' || k === 'lang')) {
		return false;
	}

	// text is mandatory
	if (typeof v.text !== 'string') {
		return false;
	}

	//lang is optional
	if (v.lang !== undefined && typeof v.lang !== 'string') {
		return false;
	}

	return true;
}

/**
 * A label string is at least two characters long. Numbers-only labels are exempt from the minimum
 * length — generated labels like page numbers are valid label texts. This is the single predicate
 * behind every label validator, here and in the internal prop definitions.
 */
export const isValidLabelString = (value: string): boolean => value.length >= 2 || containsOnlyNumbers(value);

/**
 * A label value is valid when it is a valid label string or a well-formed segment list: every entry
 * is a label segment and the joined text passes the label string predicate — the minimum length
 * applies to the label as a whole, not to each language run.
 */
export function isValidLabelSegments(value: unknown): boolean {
	if (typeof value === 'string') {
		return isValidLabelString(value);
	}
	if (Array.isArray(value)) {
		return value.length > 0 && value.every(isLabelSegment) && isValidLabelString(trimLabel(value));
	}
	return false;
}
