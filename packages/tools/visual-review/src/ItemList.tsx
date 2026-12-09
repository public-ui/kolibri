import { KolIcon, KolLink } from '@public-ui/react-v19';

import type { Entry, ItemStatus, ReviewState } from './types';

interface Props {
	entries: Entry[];
	selected: string | null;
	reviewStates: Record<string, { state: ReviewState; unsaved: boolean }>;
}

const STATUS_ICON: Record<ItemStatus, string> = {
	added: 'kolicon-plus',
	changed: 'kolicon-alert-warning',
	error: 'kolicon-alert-error',
	removed: 'kolicon-minus',
	unchanged: 'kolicon-eye',
};
const REVIEW_ICON: Record<Exclude<ReviewState, 'open'>, string> = { approved: 'kolicon-check', rejected: 'kolicon-cross' };

/**
 * Every snapshot is a link to its hash: the browser history steps through the selection, and
 * `setCurrentLocation` in the app marks the selected link with `aria-current`.
 */
export function ItemList({ entries, selected, reviewStates }: Props) {
	if (entries.length === 0) {
		return <p className="list-empty">No snapshots match the current filter.</p>;
	}
	const groups = new Map<string, Entry[]>();
	for (const entry of entries) groups.set(entry.pkg.package, [...(groups.get(entry.pkg.package) ?? []), entry]);
	return (
		<ul className="list" aria-label="Snapshots">
			{[...groups].map(([pkg, items]) => (
				<li key={pkg}>
					<span className="list-package" id={`list-package-${pkg}`}>
						{pkg}
					</span>
					<ul className="list-group" aria-labelledby={`list-package-${pkg}`}>
						{items.map((entry) => {
							const review = reviewStates[entry.key];
							const reviewed = review && review.state !== 'open' ? (review as { state: Exclude<ReviewState, 'open'>; unsaved: boolean }) : null;
							return (
								<li key={entry.key} className={`list-item status-${entry.item.status}${entry.key === selected ? ' is-selected' : ''}`}>
									<KolLink _href={`#${entry.key}`} _ariaCurrentValue="true" _label="">
										<span slot="expert" className="list-row">
											<KolIcon className="list-status" _icons={STATUS_ICON[entry.item.status]} _label={entry.item.status} />
											<span className="list-name">{entry.item.name}</span>
											{reviewed && (
												<KolIcon
													className={`list-review review-${reviewed.state}${reviewed.unsaved ? ' is-unsaved' : ''}`}
													_icons={REVIEW_ICON[reviewed.state]}
													_label={reviewed.unsaved ? `${reviewed.state}, not saved yet` : reviewed.state}
												/>
											)}
										</span>
									</KolLink>
								</li>
							);
						})}
					</ul>
				</li>
			))}
		</ul>
	);
}
