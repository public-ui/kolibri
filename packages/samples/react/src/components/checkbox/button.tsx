import type { FC } from 'react';
import React from 'react';

import type { Components } from '@public-ui/components';
import { FormWrap } from '../FormWrap';
import { SampleDescription } from '../SampleDescription';
import { CheckboxVariants } from './partials/variants';

export const CheckboxButton: FC = () => (
	<>
		<SampleDescription>
			<p>This sample shows KolCheckbox in the variant &quot;button&quot;.</p>
		</SampleDescription>

		<FormWrap<Components.KolCheckbox> RefComponent={CheckboxVariants} _variant="button" showButtons={false} />
	</>
);
