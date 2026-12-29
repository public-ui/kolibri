import type { FC } from 'react';
import React from 'react';

import { KolSingleSelect } from '@public-ui/react';

import type { Option, StencilUnknown } from '@public-ui/components';
import { SampleDescription } from '../SampleDescription';

const LONG_VALUE = 'Ein sehr langer Auswahlwert ohne Kürzung Ende';

const LONG_VALUE_OPTIONS: Option<StencilUnknown>[] = [{ label: LONG_VALUE, value: LONG_VALUE }];

export const SingleSelectLongValue: FC = () => (
	<>
		<SampleDescription>
			<p>
				The selected value of a KolSingleSelect wraps at a narrow field instead of being cut off, so it stays fully readable even with the text spacing of WCAG
				1.4.12 (letter and word spacing, line height).
			</p>
		</SampleDescription>

		<div style={{ width: '160px' }}>
			<KolSingleSelect _label="Long value in a narrow container" _options={LONG_VALUE_OPTIONS} _value={LONG_VALUE} />
		</div>
	</>
);
