import type { ToolbarItemsPropType } from '@public-ui/components';
import { KolHeading, KolToolbar } from '@public-ui/react';

import { decide, draftState, needsDecision } from './decision';
import { EMBEDDED } from './embedded';
import type { Entry, ReviewDraft, ReviewState, StatusFile } from './types';

interface Props {
	entry: Entry;
	draft: ReviewDraft;
	/** Digest of the report: an `approveAll` with it approves every snapshot. */
	digest: string;
	status: StatusFile | null;
	onChange: (draft: ReviewDraft) => void;
	/** Position of the snapshot among the listed ones, counted from 1; `null` when the filter hides it. */
	position: number | null;
	total: number;
	onPrevious: () => void;
	onNext: () => void;
}

const DECISION_TEXT: Record<ReviewState, string> = { approved: 'approved', open: 'not decided yet', rejected: 'rejected' };

/**
 * The snapshot, its facts and the decision on it in one bar directly above the images, so a decision
 * never needs scrolling away from what it is about.
 */
export function ReviewBar({ entry, draft, digest, status, onChange, position, total, onPrevious, onNext }: Props) {
	const { key, item } = entry;
	const serverState = status?.items[key];
	const decidable = needsDecision(entry);
	const decision = draftState(draft, key, item.hash, digest);
	const approvedByAll = decision === 'approved' && draftState(draft, key, item.hash, '') === 'open';

	/* One toolbar, one tab stop: the arrow keys move between the decision and the navigation buttons. */
	const items: ToolbarItemsPropType = [];
	if (decidable) {
		items.push(
			{
				type: 'button',
				_label: 'Approve',
				_icons: 'kolicon-check',
				_shortKey: 'a',
				_variant: decision === 'approved' ? 'primary' : 'secondary',
				_on: { onClick: () => onChange(decide(draft, entry, 'approved')) },
			},
			{
				type: 'button',
				_label: 'Reject',
				_icons: 'kolicon-cross',
				_shortKey: 'r',
				_variant: decision === 'rejected' ? 'danger' : 'secondary',
				_on: { onClick: () => onChange(decide(draft, entry, 'rejected')) },
			},
			/* An approval by "Approve all open changes" holds for every snapshot and has nothing to clear on one of them. */
			{
				type: 'button',
				_label: 'Clear',
				_variant: 'tertiary',
				_disabled: decision === 'open' || approvedByAll,
				_on: { onClick: () => onChange(decide(draft, entry, 'open')) },
			},
			{ type: 'hr' },
		);
	}
	items.push(
		{
			type: 'button',
			_label: 'Previous snapshot',
			_hideLabel: true,
			_icons: 'kolicon-chevron-left',
			_shortKey: 'k',
			_variant: 'tertiary',
			_disabled: position === 1 || total === 0,
			_on: { onClick: onPrevious },
		},
		{
			type: 'button',
			_label: 'Next snapshot',
			_hideLabel: true,
			_icons: 'kolicon-chevron-right',
			_shortKey: 'j',
			_variant: 'tertiary',
			_disabled: position === total || total === 0,
			_on: { onClick: onNext },
		},
	);

	return (
		<section className="review" aria-label="Review">
			<KolHeading className="review-title" _level={2} _label={key} />
			<dl className="review-facts">
				<div>
					<dt>Status</dt>
					<dd>
						{item.status}
						{item.diffPixels !== undefined && ` – ${item.diffPixels} px (${((item.diffRatio ?? 0) * 100).toFixed(2)} %)`}
						{item.sizeMismatch && ` – size ${item.sizeMismatch.expected.join('×')} → ${item.sizeMismatch.actual.join('×')}`}
					</dd>
				</div>
				<div>
					<dt>Route</dt>
					<dd>{item.route}</dd>
				</div>
				{!EMBEDDED && (
					<div>
						<dt>Published review</dt>
						<dd>{serverState ? `${serverState.state}${serverState.by ? ` by ${serverState.by}` : ''}` : 'none'}</dd>
					</div>
				)}
				{decidable && (
					<div>
						<dt>Your decision</dt>
						<dd className={`decision-${decision}`} aria-live="polite">
							{DECISION_TEXT[decision]}
							{approvedByAll && ' (approve all)'}
						</dd>
					</div>
				)}
			</dl>
			<div className="review-actions">
				<KolToolbar _label="Review actions" _items={items} />
				<span className="review-position">{position === null ? `– / ${total}` : `${position} / ${total}`}</span>
			</div>
		</section>
	);
}
