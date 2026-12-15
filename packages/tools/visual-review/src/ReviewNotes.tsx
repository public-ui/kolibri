import { useState } from 'react';

import { KolButton, KolTextarea } from '@public-ui/react';

import { annotate } from './decision';
import type { Entry, ReviewDraft, StatusFile } from './types';

interface Props {
	entry: Entry;
	draft: ReviewDraft;
	status: StatusFile | null;
	onChange: (draft: ReviewDraft) => void;
}

/** The published notes on the snapshot and the reviewer's own one. */
export function ReviewNotes({ entry, draft, status, onChange }: Props) {
	const { key } = entry;
	/* The edited text, `null` while the field shows the saved note unchanged. */
	const [noteText, setNoteText] = useState<string | null>(null);
	/* The section stays mounted across snapshots, so the focused button keeps its focus; its per-snapshot state resets here. */
	const [shownKey, setShownKey] = useState(key);
	if (shownKey !== key) {
		setShownKey(key);
		setNoteText(null);
	}
	const note = draft.notes.find((candidate) => candidate.item === key);
	const published = status?.items[key]?.notes ?? [];
	const text = noteText ?? note?.text ?? '';

	const saveNote = () => {
		onChange(annotate(draft, entry, text));
		setNoteText(null);
	};

	return (
		<section className="notes" aria-label="Notes">
			{published.length > 0 && (
				<ul className="notes-published">
					{published.map((serverNote, index) => (
						<li key={index}>
							<strong>{serverNote.by}</strong>: {serverNote.text}
						</li>
					))}
				</ul>
			)}
			<div className="notes-input">
				<KolTextarea
					_label="Note for this snapshot"
					_rows={1}
					_adjustHeight
					_value={text}
					_on={{ onInput: (_event, value) => setNoteText(String(value ?? '')) }}
				/>
				<KolButton _label={!note ? 'Add note' : text.trim() ? 'Update note' : 'Remove note'} _variant="secondary" _on={{ onClick: saveNote }} />
			</div>
		</section>
	);
}
