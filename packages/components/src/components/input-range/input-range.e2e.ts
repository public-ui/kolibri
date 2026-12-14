import { expect } from '@playwright/test';
import { test } from '@stencil/playwright';

import { testInputValueReflection } from '../../e2e';
import { testGetValidity } from '../../e2e/get-validity';
import { callback, kolEvent, nativeEvent, testInputBehaviorContract } from '../../e2e/input-behavior-contract';
import { testInputMessage } from '../../e2e/input-msg';
import type { FillAction } from '../../e2e/utils/FillAction';
import { setContentWithRetry } from '../../e2e/utils/setContentWithRetry';

const COMPONENT_NAME = 'kol-input-range';
const TEST_VALUE = '10';
const EXPECTED_VALUE = Number(TEST_VALUE);
const fillAction: FillAction = async (page) => {
	const input = page.locator('input[type=number]');
	await input.fill(TEST_VALUE);
	await input.dispatchEvent('change');
};

test.describe(COMPONENT_NAME, () => {
	testInputValueReflection<HTMLKolInputRangeElement>({
		componentName: COMPONENT_NAME,
		fillAction,
		testValue: EXPECTED_VALUE,
	});

	test.describe('Initial value', () => {
		// Without `_value` the field takes the middle of the range from the native range input.
		for (const [attributes, expected] of [
			['_min="0" _max="5"', 3],
			['_min="0" _max="50"', 25],
			['_min="-10" _max="10"', 0],
			['_min="abc" _max="xyz"', 50],
		] as const) {
			test(`takes ${expected} for ${attributes}`, async ({ page }) => {
				await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Input" ${attributes}></${COMPONENT_NAME}>`);
				await page.waitForChanges();

				expect(await page.locator(COMPONENT_NAME).evaluate((element: HTMLKolInputRangeElement) => element._value)).toBe(expected);
				await expect(page.locator('input[type=range]')).toHaveValue(String(expected));
			});
		}
	});

	test.describe('Input sync', () => {
		test('shows the slider value in the number input while dragging', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Input" _value="10"></${COMPONENT_NAME}>`);
			await page.locator('input[type=range]').evaluate((element: HTMLInputElement) => {
				element.value = '30';
				element.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
			});
			await page.waitForChanges();

			await expect(page.locator('input[type=number]')).toHaveValue('30');
			expect(await page.locator(COMPONENT_NAME).evaluate((element: HTMLKolInputRangeElement) => element._value)).toBe(30);
		});

		test('moves the slider while typing and keeps the typed text', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Input" _value="10"></${COMPONENT_NAME}>`);
			const numberInput = page.locator('input[type=number]');
			await numberInput.fill('');
			await numberInput.pressSequentially('7.0');
			await page.waitForChanges();

			await expect(page.locator('input[type=range]')).toHaveValue('7');
			await expect(numberInput).toHaveValue('7.0');
		});
	});

	test.describe('Callbacks and Events', () => {
		test('should call onFocus callback and emit focus event when input receives focus', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('input[type=number]');

			await component.evaluate((element: HTMLKolInputRangeElement) => {
				element._on = { onFocus: () => ((window as unknown as Record<string, unknown>).focusCallback = true) };
				element.addEventListener('focus', () => ((window as unknown as Record<string, unknown>).focusEvent = true));
			});

			await input.focus();
			await page.waitForChanges();

			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).focusCallback)).toBe(true);
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).focusEvent)).toBe(true);
		});

		test('should call onBlur callback and emit blur event when input loses focus', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}><button id="next">Next</button>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('input[type=number]');
			const nextButton = page.locator('#next');

			await component.evaluate((element: HTMLKolInputRangeElement) => {
				element._on = { onBlur: () => ((window as unknown as Record<string, unknown>).blurCallback = true) };
				element.addEventListener('blur', () => ((window as unknown as Record<string, unknown>).blurEvent = true));
			});

			await input.focus();
			await page.waitForChanges();
			await nextButton.focus();
			await page.waitForChanges();

			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).blurCallback)).toBe(true);
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).blurEvent)).toBe(true);
		});

		test('should call onClick callback and emit click event when input is clicked', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('input[type=number]');

			await component.evaluate((element: HTMLKolInputRangeElement) => {
				element._on = { onClick: () => ((window as unknown as Record<string, unknown>).clickCallback = true) };
				element.addEventListener('click', () => ((window as unknown as Record<string, unknown>).clickEvent = true));
			});

			await input.click();
			await page.waitForChanges();

			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).clickCallback)).toBe(true);
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).clickEvent)).toBe(true);
		});

		test('should call onInput callback and emit input event with value when the value changes', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('input[type=number]');

			await component.evaluate((element: HTMLKolInputRangeElement) => {
				element._on = { onInput: (_event: Event, value?: unknown) => ((window as unknown as Record<string, unknown>).inputValue = value) };
				element.addEventListener('input', (event: Event) => ((window as unknown as Record<string, unknown>).inputDetail = (event as CustomEvent).detail));
			});

			await input.fill(TEST_VALUE);
			await page.waitForChanges();

			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).inputValue)).toBe(EXPECTED_VALUE);
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).inputDetail)).toBe(EXPECTED_VALUE);
		});
	});

	testInputMessage<HTMLKolInputRangeElement>(COMPONENT_NAME);
	testGetValidity<HTMLKolInputRangeElement>(COMPONENT_NAME);

	testInputBehaviorContract<HTMLKolInputRangeElement>({
		componentName: COMPONENT_NAME,
		fillAction: async (input) => {
			await input.fill(TEST_VALUE);
		},
		inputSelector: 'input.kol-input-range__input--number',
		pinned: {
			edit: [
				kolEvent('focus'),
				callback('focus'),
				nativeEvent('focus'),
				kolEvent('input', 10),
				callback('input', 10),
				kolEvent('change', 10),
				callback('change', 10),
				kolEvent('blur'),
				callback('blur'),
				nativeEvent('blur'),
			],
			click: [kolEvent('focus'), callback('focus'), nativeEvent('focus'), kolEvent('click'), callback('click'), nativeEvent('click')],
			keydown: [kolEvent('focus'), callback('focus'), nativeEvent('focus'), kolEvent('keydown'), callback('keydown'), nativeEvent('keydown')],
			touchedAfterBlur: true,
			initialValue: 50,
			formData: [],
			experimentalFormData: [['field', TEST_VALUE]],
			syncedValue: TEST_VALUE,
		},
	});
});
