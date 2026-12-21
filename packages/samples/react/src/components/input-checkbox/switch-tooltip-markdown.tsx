import type { FC } from 'react';
import React, { useCallback } from 'react';

import { KolInputCheckbox } from '@public-ui/react-v19';

import { SampleDescription } from '../SampleDescription';

/**
 * The label carries every formatting of the Markdown subset, so the visible label and the tooltip of
 * the icon-only variant show the same formatting.
 */
const MARKDOWN_LABEL = 'Toggles **bold**, *italic*, ~~strikethrough~~ and `code`.\nThe [documentation](https://public-ui.github.io) has the details.';

export const InputCheckboxSwitchTooltipMarkdown: FC = () => {
	// The tooltip opens on focus, so the icon-only variant receives the focus right on mount.
	const focusRef = useCallback((instance: HTMLKolInputCheckboxElement | null) => {
		if (instance) {
			void instance.focus();
		}
	}, []);

	return (
		<>
			<SampleDescription>
				<p>
					This sample shows the switch variant with a markdown label, visibly and as the tooltip of the icon-only variant while it is focused. The tooltip keeps
					the base font styles, because it inherits across the shadow boundary from the page.
				</p>
			</SampleDescription>

			<div className="grid gap-4">
				<KolInputCheckbox _allowMarkdown _checked _label={MARKDOWN_LABEL} _variant="switch" />
				<KolInputCheckbox ref={focusRef} _allowMarkdown _checked _hideLabel _label={MARKDOWN_LABEL} _variant="switch" />
			</div>
		</>
	);
};
