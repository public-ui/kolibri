import type { FC } from 'react';
import React from 'react';

import { SampleColumns } from '../SampleColumns';
import { SampleDescription } from '../SampleDescription';
import { SampleGroup } from '../SampleGroup';
import { SwitchCases } from './cases';

export const SwitchBasic: FC = () => (
	<>
		<SampleDescription>
			<p>
				KolSwitch renders a switch that is semantically a checkbox and carries the ARIA role <code>switch</code>. The sample shows the component with all
				states.
			</p>
		</SampleDescription>
		<SampleColumns>
			<SampleGroup heading="Switch">
				<SwitchCases blockIdPrefix="switch" />
			</SampleGroup>
		</SampleColumns>
	</>
);
