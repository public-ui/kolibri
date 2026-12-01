import { h } from '@stencil/core';
import { newSpecPage } from '@stencil/core/testing';

import type { Option, StencilUnknown } from '../../schema';
import { KolSingleSelect } from './component';

const options: Option<StencilUnknown>[] = [
	{ label: 'Alpha', value: 'a' },
	{ label: 'Beta', value: 'b' },
];

const fireInput = (instance: KolSingleSelect, value: string): void => {
	instance['handleSingleSelectInput']({ target: { value } } as unknown as Event);
};

describe('kol-single-select value semantics (#11654)', () => {
	it('commits an option right away when the typed text names it by its exact label', async () => {
		const onInput = jest.fn();
		const onChange = jest.fn();
		const page = await newSpecPage({
			components: [KolSingleSelect],
			template: () => <kol-single-select _label="Test" _options={options} _on={{ onInput, onChange }} />,
		});
		const instance = page.rootInstance as KolSingleSelect;

		fireInput(instance, 'alpha');
		await page.waitForChanges();

		expect(instance._value).toBe('a');
		expect(onInput.mock.calls[0][1]).toBe('a');
		expect(onChange).not.toHaveBeenCalled();
	});

	it('does not commit a typed text that does not name an option exactly', async () => {
		const onInput = jest.fn();
		const onChange = jest.fn();
		const page = await newSpecPage({
			components: [KolSingleSelect],
			template: () => <kol-single-select _label="Test" _options={options} _on={{ onInput, onChange }} />,
		});
		const instance = page.rootInstance as KolSingleSelect;

		fireInput(instance, 'alph');
		await page.waitForChanges();

		expect(instance._value).toBeNull();
		expect(onInput).not.toHaveBeenCalled();
		expect(onChange).not.toHaveBeenCalled();
	});

	it('reports the pending change when the focus leaves the field', async () => {
		const onInput = jest.fn();
		const onChange = jest.fn();
		const page = await newSpecPage({
			components: [KolSingleSelect],
			template: () => <kol-single-select _label="Test" _options={options} _on={{ onInput, onChange }} />,
		});
		const instance = page.rootInstance as KolSingleSelect;

		fireInput(instance, 'alpha');
		await page.waitForChanges();
		instance['reportPendingChange']();

		expect(onChange.mock.calls[0][1]).toBe('a');
	});

	it('falls back to the first enabled option when the selected option is removed from _options', async () => {
		const page = await newSpecPage({
			components: [KolSingleSelect],
			template: () => <kol-single-select _label="Test" _options={options} _value="b" />,
		});
		const instance = page.rootInstance as KolSingleSelect;
		expect(instance._value).toBe('b');

		const select = page.body.querySelector('kol-single-select') as HTMLElement & { _options: Option<StencilUnknown>[] };
		select._options = [
			{ label: 'Alpha', value: 'a' },
			{ label: 'Only', value: 'only' },
		];
		await page.waitForChanges();

		expect(instance._value).toBe('a');
	});

	it('keeps an empty value empty when the options change', async () => {
		const page = await newSpecPage({
			components: [KolSingleSelect],
			template: () => <kol-single-select _label="Test" _options={options} />,
		});
		const instance = page.rootInstance as KolSingleSelect;
		expect(instance._value).toBeNull();

		const select = page.body.querySelector('kol-single-select') as HTMLElement & { _options: Option<StencilUnknown>[] };
		select._options = [
			{ label: 'Only', value: 'only' },
			{ label: 'Alpha', value: 'a' },
		];
		await page.waitForChanges();

		expect(instance._value).toBeNull();
	});
});

describe('kol-single-select form reset (#11654)', () => {
	it('restores the loaded value on a form reset without events', async () => {
		const onInput = jest.fn();
		const onChange = jest.fn();
		const page = await newSpecPage({
			components: [KolSingleSelect],
			template: () => (
				<form>
					<kol-single-select _label="Test" _options={options} _value="b" _on={{ onInput, onChange }} />
				</form>
			),
		});
		const instance = page.rootInstance as KolSingleSelect;
		(page.body.querySelector('kol-single-select') as HTMLElement & { _value: StencilUnknown })._value = 'a';
		await page.waitForChanges();

		// The mock document does not implement form.reset(); dispatching the reset event is what the browser does.
		page.doc.querySelector('form')!.dispatchEvent(new Event('reset'));
		await page.waitForChanges();

		expect(instance._value).toBe('b');
		expect(onInput).not.toHaveBeenCalled();
		expect(onChange).not.toHaveBeenCalled();
	});

	it('restores the empty state on a form reset', async () => {
		const page = await newSpecPage({
			components: [KolSingleSelect],
			template: () => (
				<form>
					<kol-single-select _label="Test" _options={options} />
				</form>
			),
		});
		const instance = page.rootInstance as KolSingleSelect;
		(page.body.querySelector('kol-single-select') as HTMLElement & { _value: StencilUnknown })._value = 'a';
		await page.waitForChanges();

		// The mock document does not implement form.reset(); dispatching the reset event is what the browser does.
		page.doc.querySelector('form')!.dispatchEvent(new Event('reset'));
		await page.waitForChanges();

		expect(instance._value).toBeNull();
		expect(instance['inputValue']).toBe('');
	});
});
