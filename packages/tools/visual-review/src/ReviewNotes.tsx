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
	const [noteText, setNoteText] = useState('');
	/* The section stays mounted across snapshots, so the focused button keeps its focus; its per-snapshot state resets here. */
	const [shownKey, setShownKey] = useState(key);
	if (shownKey !== key) {
		setShownKey(key);
		setNoteText('');
	}
	const note = draft.notes.find((candidate) => candidate.item === key);
	const published = status?.items[key]?.notes ?? [];

	const saveNote = () => {
		onChange(annotate(draft, entry, noteText));
		setNoteText('');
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
					_value={noteText || note?.text || ''}
					_on={{ onInput: (_event, value) => setNoteText(String(value ?? '')) }}
				/>
				<KolButton _label={note ? 'Update note' : 'Add note'} _variant="secondary" _on={{ onClick: saveNote }} />
			</div>
		</section>
	);
}
