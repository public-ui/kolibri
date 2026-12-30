import { h } from '@stencil/core';

import { renderFunctionalComponentToSpecPage } from '../../../utils/testing';
import { CheckboxFieldFC } from './component';

const noop = (): void => {};

describe.each(['button', 'default', 'switch'] as const)('CheckboxFieldFC as %s', (variant) => {
	it.each([
		{ checked: false, indeterminate: undefined, labelAlign: 'left' },
		{ checked: false, indeterminate: undefined, labelAlign: 'right' },
		{ checked: false, indeterminate: true, labelAlign: 'right' },
		{ checked: true, indeterminate: undefined, labelAlign: 'right' },
	] as const)('should render with %j', async ({ checked, indeterminate, labelAlign }) => {
		const page = await renderFunctionalComponentToSpecPage(() => (
			<CheckboxFieldFC
				checkboxProps={{ icon: 'kolicon-check', inputProps: { checked, id: 'id', indeterminate } }}
				checked={checked}
				fieldControlProps={{ id: 'id', label: 'Label', refTooltip: noop }}
				formFieldProps={{ id: 'id', label: 'Label', refTooltip: noop, renderNoLabel: true, renderNoTooltip: true }}
				indeterminate={indeterminate}
				labelAlign={labelAlign}
				variant={variant}
			/>
		));

		expect(page.root).toMatchSnapshot();
	});
});
