import type { FC } from 'react';
import React from 'react';

import { SampleColumns } from '../SampleColumns';
import { SampleDescription } from '../SampleDescription';
import { SampleGroup } from '../SampleGroup';
import { ToggleButtonCases } from './cases';

export const ToggleButtonBasic: FC = () => (
	<>
		<SampleDescription>
			<p>
				KolToggleButton renders a toggle button that is semantically a checkbox. The sample shows the component with all states. The button label comes from the
				hidden input label or from the state icons.
			</p>
		</SampleDescription>
		<SampleColumns>
			<SampleGroup heading="Toggle Button">
				<ToggleButtonCases blockIdPrefix="toggle-button" />
			</SampleGroup>
		</SampleColumns>
	</>
);
