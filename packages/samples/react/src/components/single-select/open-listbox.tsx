import { KolSingleSelect } from '@public-ui/react';
import type { FC } from 'react';
import React, { useRef } from 'react';
import { useSearchParams } from 'react-router';

import { useOpenListbox } from '../../hooks/useOpenListbox';
import { SampleDescription } from '../SampleDescription';

export const SingleSelectOpenListbox: FC = () => {
	const [searchParams] = useSearchParams();
	const openListbox = searchParams.get('open-listbox') as string;
	const ref = useRef<HTMLKolSingleSelectElement>(null);

	useOpenListbox(ref, openListbox === 'true', {
		focus: '.kol-single-select__search-input',
		listbox: '.kol-custom-suggestions-options-group',
		toggle: '.kol-custom-suggestions-toggle',
	});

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
