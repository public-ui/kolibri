import { h } from '@stencil/core';
import { newSpecPage } from '@stencil/core/testing';

import type { Option, StencilUnknown } from '../../schema';
import { KolSingleSelect } from './component';

const options: Option<StencilUnknown>[] = [
	{ label: 'North', value: 'N' },
	{ label: 'South', value: 'S' },
	{ label: 'West', value: 'W', disabled: true },
];

async function setupOpenListbox(focusedOptionIndex: number) {
	const page = await newSpecPage({
		components: [KolSingleSelect],
		template: () => <kol-single-select _label="Test" _options={options} />,
	});

	const instance = page.rootInstance as KolSingleSelect;
	instance.isOpen = true;
	instance['focusedIndex'] = focusedOptionIndex;
	await page.waitForChanges();

	return { page, instance };
}

describe('kol-single-select keyboard selection (#10870)', () => {
	it.each(['Enter', 'NumpadEnter'])('selects the focused option and closes the listbox on %s', async (key) => {
		const { page, instance } = await setupOpenListbox(1);

		instance['handleSearchKeyDown'](new KeyboardEvent('keydown', { key }));
		await page.waitForChanges();

		expect(instance._value).toBe('S');
		expect(instance.isOpen).toBe(false);
	});

	it('handles Enter dispatched on the search field exactly once and keeps the listbox closed', async () => {
		const { page, instance } = await setupOpenListbox(1);

		// Regression guard: the Enter that commits and closes must not bubble into the host route
		// and open the closed picker again.
		const search = page.root?.shadowRoot?.querySelector('.kol-single-select__search-input');
		expect(search).toBeDefined();
		search?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
		await page.waitForChanges();

		expect(instance._value).toBe('S');
		expect(instance.isOpen).toBe(false);
	});

	it('ignores Enter on a disabled option and keeps the listbox open', async () => {
		const { page, instance } = await setupOpenListbox(2);

		instance['handleSearchKeyDown'](new KeyboardEvent('keydown', { key: 'Enter' }));
		await page.waitForChanges();

		expect(instance._value).toBeNull();
		expect(instance.isOpen).toBe(true);
	});
});
