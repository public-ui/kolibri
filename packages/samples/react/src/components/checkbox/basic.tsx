import type { FC } from 'react';
import React from 'react';

import { FormWrap } from '../FormWrap';
import { SampleDescription } from '../SampleDescription';
import { CheckboxVariants } from './partials/variants';

export const CheckboxBasic: FC = () => (
	<>
		<SampleDescription>
			<p>KolCheckbox renders a checkbox. The sample shows KolCheckbox in a form context with all variations and states.</p>
		</SampleDescription>
		<FormWrap RefComponent={CheckboxVariants} showButtons={false} />
	</>
);
