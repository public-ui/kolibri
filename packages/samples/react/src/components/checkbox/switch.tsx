import type { FC } from 'react';
import React from 'react';
import { FormWrap } from '../FormWrap';
import { SampleDescription } from '../SampleDescription';
import { CheckboxVariants } from './partials/variants';

export const CheckboxSwitch: FC = () => (
	<>
		<SampleDescription>
			<p>This sample shows KolCheckbox in the variant &quot;switch&quot;.</p>
		</SampleDescription>

		<FormWrap RefComponent={CheckboxVariants} _variant="switch" showButtons={false} />
	</>
);
