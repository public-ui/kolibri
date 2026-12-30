import React, { forwardRef } from 'react';

import { CheckboxCases } from './cases';

import type { Components } from '@public-ui/components';
import { SampleColumns } from '../../SampleColumns';
import { SampleGroup } from '../../SampleGroup';
export const CheckboxVariants = forwardRef<HTMLKolCheckboxElement, Components.KolCheckbox>(function CheckboxVariant(props, ref) {
	return (
		<>
			<SampleColumns>
				<SampleGroup heading='Label align "left" with label'>
					<CheckboxCases blockIdPrefix="left" {...props} _labelAlign="left" />
				</SampleGroup>
				<SampleGroup heading='Label align "left" without Label (hideLabel)'>
					<CheckboxCases blockIdPrefix="left-hide" snapshotOnly="error" ref={ref} {...props} _hideLabel _labelAlign="left" />
				</SampleGroup>
			</SampleColumns>
			<SampleColumns>
				<SampleGroup heading='Label align "right" with label'>
					<CheckboxCases blockIdPrefix="right" {...props} />
				</SampleGroup>
				<SampleGroup heading='Label align "right" without Label (hideLabel)'>
					<CheckboxCases blockIdPrefix="right-hide" snapshotOnly="error" ref={ref} {...props} _hideLabel />
				</SampleGroup>
			</SampleColumns>
		</>
	);
});
