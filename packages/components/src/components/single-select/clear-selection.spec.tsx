import { h } from '@stencil/core';
import { newSpecPage } from '@stencil/core/testing';

import type { Option, StencilUnknown } from '../../schema';
import { KolSingleSelect } from './component';

const options: Option<StencilUnknown>[] = [
	{ label: 'North', value: 'N' },
	{ label: 'South', value: 'S' },
];

describe('kol-single-select clear selection (#11654)', () => {
	it('removes the selection, reports input and change with null and clears the input', async () => {
		const onInput = jest.fn();
		const onChange = jest.fn();
		const page = await newSpecPage({
			components: [KolSingleSelect],
			template: () => <kol-single-select _hasClearButton _label="Test" _on={{ onChange, onInput }} _options={options} _value="S" />,
		});

		const instance = page.rootInstance as KolSingleSelect;
		instance['clearSelection']();
		await page.waitForChanges();

		expect(instance._value).toBeNull();
		expect(instance['inputValue']).toBe('');
		expect(onInput.mock.calls[0][1]).toBeNull();
		expect(onChange.mock.calls[0][1]).toBeNull();
	});

	it('clears without events when there is no selection', async () => {
		const onInput = jest.fn();
		const onChange = jest.fn();
		const page = await newSpecPage({
			components: [KolSingleSelect],
			template: () => <kol-single-select _hasClearButton _label="Test" _on={{ onChange, onInput }} _options={options} />,
		});

		const instance = page.rootInstance as KolSingleSelect;
		instance['clearSelection']();
		await page.waitForChanges();

		expect(instance._value).toBeNull();
		expect(instance['inputValue']).toBe('');
		expect(onInput).not.toHaveBeenCalled();
		expect(onChange).not.toHaveBeenCalled();
	});
});
