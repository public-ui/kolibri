import type { FC } from 'react';
import React, { useState } from 'react';

import { KolButton, KolInputCheckbox, KolInputRadio } from '@public-ui/react-v19';

import { SampleBlock } from '../SampleBlock';
import { SampleDescription } from '../SampleDescription';
import { SampleForm } from '../SampleForm';
import { SnapshotHide } from '../SnapshotHide';

import type { OrientationPropType } from '@public-ui/components';
export const InputRadioHorizontal: FC = () => {
	const [show, setShow] = useState(true);
	const [orientation, setOrientation] = useState<OrientationPropType>('horizontal');

	const options = [
		{ label: 'Field 1', value: 1 },
		{ label: 'Field 2', value: 2 },
	];

	const showClick = () => {
		setShow((s) => !s);
	};

	const toggleOrientation = () => {
		setOrientation((o) => (o === 'horizontal' ? 'vertical' : 'horizontal'));
	};

	return (
		<div className="grid gap-4">
			<SampleDescription>
				<p>
					This sample shows the <code>horizontal</code> and <code>vertical</code> orientation of KolInoutRadio. It also features a button to test re-rendering.
				</p>
			</SampleDescription>

			<SnapshotHide>
				<div className="flex gap-4">
					<KolButton _label="Click me a few times" _on={{ onClick: showClick }} />
					<KolInputCheckbox _label="Switch orientation (horizontal/vertical)" _on={{ onChange: toggleOrientation }} _variant="switch" />
				</div>
			</SnapshotHide>
			{show && (
				<SampleForm>
					<SampleBlock id="orientation" className="container my-4 d-grid gap-4">
						<KolInputRadio _label={`Test (${orientation})`} _options={options} _orientation={orientation} _required />
						<KolInputRadio _hideLabel _label={`Test (${orientation})`} _options={options} _orientation={orientation} _required />
					</SampleBlock>
				</SampleForm>
			)}
		</div>
	);
};
