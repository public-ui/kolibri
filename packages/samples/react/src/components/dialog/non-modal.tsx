import type { FC } from 'react';
import React, { useRef } from 'react';

import { KolButton, KolDialog } from '@public-ui/react-v19';
import { SampleDescription } from '../SampleDescription';

export const DialogNonModal: FC = () => {
	const dialogElement = useRef<HTMLKolDialogElement>(null);

	return (
		<>
			<SampleDescription>
				<p>
					KolDialog opened non-modal via <code>show()</code>: the page behind stays interactive, but the dialog paints above page content that comes later in
					the DOM. The box below is positioned with a z-index of 500 — without the dialog stacking fix, it would cover the open dialog.
				</p>
			</SampleDescription>

			<div className="flex flex-wrap gap-4">
				<KolButton _label="Open non-modal dialog" _on={{ onClick: () => dialogElement.current?.show() }} />
			</div>

			<KolDialog ref={dialogElement} _label="Non-modal dialog" _variant="card" _width="30%">
				<p className="mt-0">The page behind me stays interactive — but I stay on top of the positioned page content.</p>
				<KolButton _label="Close" _on={{ onClick: () => dialogElement.current?.close() }} />
			</KolDialog>

			<div className="border border-dashed border-gray p-4" style={{ position: 'relative', zIndex: 500 }}>
				Positioned page content (z-index 500) that comes after the dialog in the DOM.
			</div>
		</>
	);
};
