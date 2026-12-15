import { KolSingleSelect } from '@public-ui/react';
import type { FC } from 'react';
import React, { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';
import { SampleDescription } from '../SampleDescription';

export const SingleSelectOpenListbox: FC = () => {
	const [searchParams] = useSearchParams();
	const openListbox = searchParams.get('open-listbox') as string;
	const ref = useRef<HTMLKolSingleSelectElement>(null);

	useEffect(() => {
		if (openListbox !== 'true') {
			return;
		}
		/*
		 * The shadow DOM and the picker build asynchronously, so the toggle may not open the
		 * listbox on the first click; click once per frame until the listbox reports itself open,
		 * which lets the visual tests photograph it in its open state.
		 */
		let tries = 0;
		const fire = (): void => {
			const root = ref.current?.shadowRoot;
			const toggle = root?.querySelector<HTMLElement>('.kol-custom-suggestions-toggle');
			const listbox = root?.querySelector('.kol-custom-suggestions-options-group');
			if (!toggle || !listbox || !listbox.checkVisibility()) {
				toggle?.click();
			}
			if (tries++ < 600) {
				requestAnimationFrame(fire);
			}
		};
		fire();
	}, [openListbox]);

	return (
		<>
			<SampleDescription>
				<p>
					Shows a SingleSelect in a narrow container with long option labels. The open listbox grows with its widest option, is at least as wide as the field,
					caps at 90% of the viewport, and wraps unbreakable tokens cleanly instead of clipping them.
				</p>
			</SampleDescription>

			{/* The visual-tests host runs a 625% html font-size baseline, which makes rem-based widths explode; the pixel width keeps this container a narrow field on any host. */}
			<div style={{ width: '192px' }}>
				<KolSingleSelect
					ref={ref}
					_label="Authority"
					_options={[
						{
							label: 'Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaftsmitgliederversammlungsprotokoll',
							value: 'donaudampfschifffahrt',
						},
						{ label: 'Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz', value: 'rindfleisch' },
						{ label: 'Brandenburgisches Landesamt für Denkmalpflege und Archäologisches Landesmuseum', value: 'bldam' },
						{ label: 'Kraftfahrzeug-Haftpflichtversicherung', value: 'kfv' },
						{ label: 'Short', value: 'short' },
					]}
				/>
			</div>
		</>
	);
};
