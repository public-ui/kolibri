import { useState } from 'react';

import { KolAlert, KolButton, KolHeading, KolLink, KolTextarea } from '@public-ui/react-v19';

import { formatReviewComment, summarize } from './review-comment';
import type { Entry, ReviewDraft, ReviewState, StatusFile } from './types';

interface Props {
	entry: Entry;
	draft: ReviewDraft;
	/** Digest of the report: an `approveAll` with it approves every snapshot. */
	digest: string;
	status: StatusFile | null;
	onChange: (draft: ReviewDraft) => void;
	pageUrl: string;
	prUrl: string | null;
	auth: { login: string | null; saving: boolean; error: string | null; dirty: boolean; onSave: () => void };
}

export function draftState(draft: ReviewDraft, key: string, hash: string, digest: string): ReviewState {
	if (draft.rejects.some((entry) => entry.item === key && entry.hash === hash)) return 'rejected';
	if (draft.approveAll?.digest === digest || draft.approvals.some((entry) => entry.item === key && entry.hash === hash)) return 'approved';
	return 'open';
}

function without<T extends { item: string }>(list: T[], key: string): T[] {
	return list.filter((entry) => entry.item !== key);
}

const DECISION_TEXT: Record<ReviewState, string> = { approved: 'approved', open: 'not decided yet', rejected: 'rejected' };

export function ReviewPanel({ entry, draft, digest, status, onChange, pageUrl, prUrl, auth }: Props) {
	const { key, item } = entry;
	const [noteText, setNoteText] = useState('');
	const [copied, setCopied] = useState(false);
	/* The panel stays mounted across snapshots, so the focused button keeps its focus; its per-snapshot state resets here. */
	const [shownKey, setShownKey] = useState(key);
	if (shownKey !== key) {
		setShownKey(key);
		setNoteText('');
	}
	const serverState = status?.items[key];
	const note = draft.notes.find((candidate) => candidate.item === key);
	const needsDecision = item.status !== 'unchanged' && item.status !== 'error';
	const decision = draftState(draft, key, item.hash, digest);
	const approvedByAll = decision === 'approved' && draftState(draft, key, item.hash, '') === 'open';

	const approve = () =>
		onChange({ ...draft, approvals: [...without(draft.approvals, key), { item: key, hash: item.hash }], rejects: without(draft.rejects, key) });
	const reject = () =>
		onChange({ ...draft, rejects: [...without(draft.rejects, key), { item: key, hash: item.hash }], approvals: without(draft.approvals, key) });
	const clear = () => onChange({ ...draft, approvals: without(draft.approvals, key), rejects: without(draft.rejects, key) });
	const saveNote = () => {
		const notes = without(draft.notes, key);
		if (noteText.trim()) notes.push({ item: key, hash: item.hash, text: noteText.trim() });
		onChange({ ...draft, notes });
		setNoteText('');
	};
	const copyComment = async () => {
		const body = formatReviewComment(draft, pageUrl, summarize(draft));
		try {
			await navigator.clipboard.writeText(body);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 2000);
		} catch {
			window.prompt('Copy the comment and post it on the pull request:', body);
		}
	};

	return (
		<section className="review" aria-label="Review">
			<KolHeading className="review-title" _level={2} _label={key} />
			<dl className="review-facts">
				<dt>Route</dt>
				<dd>{item.route}</dd>
				<dt>Status</dt>
				<dd>
					{item.status}
					{item.diffPixels !== undefined && ` – ${item.diffPixels} px (${((item.diffRatio ?? 0) * 100).toFixed(2)} %)`}
					{item.sizeMismatch && ` – size ${item.sizeMismatch.expected.join('×')} → ${item.sizeMismatch.actual.join('×')}`}
				</dd>
				<dt>Published review</dt>
				<dd>
					{serverState ? (
						<>
							{serverState.state}
							{serverState.by && ` by ${serverState.by}`}
						</>
					) : (
						'none'
					)}
					{serverState?.notes.map((serverNote, index) => (
						<div key={index} className="review-note">
							<strong>{serverNote.by}</strong>: {serverNote.text}
						</div>
					))}
				</dd>
				{needsDecision && (
					<>
						<dt>Your decision</dt>
						<dd aria-live="polite">
							{DECISION_TEXT[decision]}
							{approvedByAll && ' (approve all)'}
						</dd>
					</>
				)}
			</dl>

			{needsDecision && (
				<div className="review-actions" role="group" aria-label="Decision">
					<KolButton
						_label="Approve"
						_icons="kolicon-check"
						_shortKey="a"
						_variant={decision === 'approved' ? 'primary' : 'secondary'}
						_on={{ onClick: approve }}
					/>
					<KolButton
						_label="Reject"
						_icons="kolicon-cross"
						_shortKey="r"
						_variant={decision === 'rejected' ? 'danger' : 'secondary'}
						_on={{ onClick: reject }}
					/>
					<KolButton _label="Clear" _variant="tertiary" _on={{ onClick: clear }} />
				</div>
			)}

			<div className="review-note-input">
				<KolTextarea
					_label="Note for this snapshot"
					_rows={2}
					_value={noteText || note?.text || ''}
					_on={{ onInput: (_event, value) => setNoteText(String(value ?? '')) }}
				/>
				<KolButton _label={note ? 'Update note' : 'Add note'} _variant="secondary" _on={{ onClick: saveNote }} />
			</div>

			<div className="review-submit">
				<p>
					Your review: <strong>{summarize(draft)}</strong>
					{auth.dirty && <span className="is-unsaved"> – not saved yet</span>}
				</p>
				<div className="review-submit-actions">
					{auth.login ? (
						<KolButton
							_label={auth.saving ? 'Saving…' : `Save to pull request as ${auth.login}`}
							_variant="primary"
							_disabled={auth.saving || !auth.dirty}
							_on={{ onClick: auth.onSave }}
						/>
					) : (
						<>
							<KolButton _label={copied ? 'Copied!' : 'Copy comment for the pull request'} _variant="primary" _on={{ onClick: () => void copyComment() }} />
							{prUrl && <KolLink _href={prUrl} _target="_blank" _label="Open the pull request" />}
						</>
					)}
				</div>
				{auth.error && (
					<KolAlert _type="error" _variant="msg" _alert>
						{auth.error}
					</KolAlert>
				)}
			</div>
		</section>
	);
}
