import type { Entry, ReviewDraft, ReviewState } from './types';

export function draftState(draft: ReviewDraft, key: string, hash: string, digest: string): ReviewState {
	if (draft.rejects.some((entry) => entry.item === key && entry.hash === hash)) return 'rejected';
	if (draft.approveAll?.digest === digest || draft.approvals.some((entry) => entry.item === key && entry.hash === hash)) return 'approved';
	return 'open';
}

function without<T extends { item: string }>(list: T[], key: string): T[] {
	return list.filter((entry) => entry.item !== key);
}

/** The draft with `state` as the decision on the snapshot of `entry`; `open` clears an earlier decision. */
export function decide(draft: ReviewDraft, entry: Entry, state: ReviewState): ReviewDraft {
	const { key, item } = entry;
	const decision = { item: key, hash: item.hash };
	return {
		...draft,
		approvals: state === 'approved' ? [...without(draft.approvals, key), decision] : without(draft.approvals, key),
		rejects: state === 'rejected' ? [...without(draft.rejects, key), decision] : without(draft.rejects, key),
	};
}

/** The draft with `text` as the note on the snapshot of `entry`; an empty text removes the note. */
export function annotate(draft: ReviewDraft, entry: Entry, text: string): ReviewDraft {
	const notes = without(draft.notes, entry.key);
	if (text.trim()) notes.push({ item: entry.key, hash: entry.item.hash, text: text.trim() });
	return { ...draft, notes };
}

/** Whether the snapshot differs from the baseline and therefore takes an approval or a rejection. */
export function needsDecision(entry: Entry): boolean {
	return entry.item.status !== 'unchanged' && entry.item.status !== 'error';
}
