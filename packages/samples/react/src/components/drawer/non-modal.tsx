import type { FC } from 'react';
import React, { useRef } from 'react';

import { KolButton, KolDrawer } from '@public-ui/react-v19';
import { SampleDescription } from '../SampleDescription';

export const DrawerNonModal: FC = () => {
	const drawerElement = useRef<HTMLKolDrawerElement>(null);

	return (
		<>
			<SampleDescription>
				<p>
					KolDrawer opened non-modal via <code>show()</code>: the page behind stays interactive, but the drawer paints above page content that comes later in
					the DOM. The box below is positioned with a z-index of 500 — without the drawer stacking fix, it would cover the open drawer.
				</p>
			</SampleDescription>

			<div className="flex flex-wrap gap-4">
				<KolButton _label="Open non-modal drawer" _on={{ onClick: () => drawerElement.current?.show() }} />
			</div>

			{/* The drawer opens from the right edge so that its panel overlaps the positioned box below. */}
			<KolDrawer ref={drawerElement} _label="Non-modal drawer" _align="right">
				<p className="mt-0">The page behind me stays interactive — but I stay on top of the positioned page content.</p>
				<KolButton _label="Close drawer" _on={{ onClick: () => drawerElement.current?.close() }} />
			</KolDrawer>

			<div className="border border-dashed border-gray p-4" style={{ position: 'relative', zIndex: 500 }}>
				Positioned page content (z-index 500) that comes after the drawer in the DOM.
			</div>
		</>
	);
};
