import { useState } from 'react';

import { KolAlert, KolButton, KolLink } from '@public-ui/react';

import { REQUEST_NAME } from './embedded';
import { formatReviewComment, summarize } from './review-comment';
import type { ReviewDraft } from './types';

interface Props {
	draft: ReviewDraft;
	pageUrl: string;
	prUrl: string | null;
	auth: { login: string | null; saving: boolean; error: string | null; dirty: boolean; onSave: () => void };
}

/** The whole review and the way it gets onto the request: saved with the token, or copied as a comment. */
export function ReviewSubmit({ draft, pageUrl, prUrl, auth }: Props) {
	const [copied, setCopied] = useState(false);

	const copyComment = async () => {
		const body = formatReviewComment(draft, pageUrl, summarize(draft));
		try {
			await navigator.clipboard.writeText(body);
			setCopied(true);
			window.setTimeout(() => setCopied(false), 2000);
		} catch {
			window.prompt(`Copy the comment and post it on the ${REQUEST_NAME}:`, body);
		}
	};

	return (
		<section className="submit" aria-label="Your review">
			<p className="submit-summary">
				Your review: <strong>{summarize(draft)}</strong>
				{auth.dirty && <span className="is-unsaved"> – not saved yet</span>}
			</p>
			<div className="submit-actions">
				{auth.login ? (
					<KolButton
						_label={auth.saving ? 'Saving…' : `Save to pull request as ${auth.login}`}
						_variant="primary"
						_disabled={auth.saving || !auth.dirty}
						_on={{ onClick: auth.onSave }}
					/>
				) : (
					<>
						<KolButton _label={copied ? 'Copied!' : `Copy comment for the ${REQUEST_NAME}`} _variant="primary" _on={{ onClick: () => void copyComment() }} />
						{prUrl && <KolLink _href={prUrl} _target="_blank" _label={`Open the ${REQUEST_NAME}`} />}
					</>
				)}
			</div>
			{auth.error && (
				<KolAlert className="submit-error" _type="error" _variant="msg" _alert>
					{auth.error}
				</KolAlert>
			)}
		</section>
	);
}
