import { expect } from '@playwright/test';
import type { E2EPage } from '@stencil/playwright';
import { test } from '@stencil/playwright';

import { testInputValueReflection } from '../../e2e';
import { testGetValidity } from '../../e2e/get-validity';
import { callback, kolEvent, nativeEvent, testInputBehaviorContract } from '../../e2e/input-behavior-contract';
import { testInputMessage } from '../../e2e/input-msg';
import type { FillAction } from '../../e2e/utils/FillAction';
import { setContentWithRetry } from '../../e2e/utils/setContentWithRetry';

const COMPONENT_NAME = 'kol-input-number';
const TEST_VALUE = '10.23';
const fillAction: FillAction = async (page) => {
	await page.locator('input').fill(TEST_VALUE);
};

// Helper function to set up callbacks
const setupCallbacks = async (page: E2EPage) => {
	const inputCallbackPromise = page.locator('kol-input-number').evaluate((element: HTMLKolInputNumberElement) => {
		return new Promise<unknown>((resolve) => {
			element._on = {
				...element._on,
				onInput: (_event: Event, value?: unknown) => {
					resolve(value);
				},
			};
		});
	});
	const changeCallbackPromise = page.locator('kol-input-number').evaluate((element: HTMLKolInputNumberElement) => {
		return new Promise<unknown>((resolve) => {
			element._on = {
				...element._on,
				onChange: (_event: Event, value?: unknown) => {
					resolve(value);
				},
			};
		});
	});
	await page.waitForChanges();
	return { inputCallbackPromise, changeCallbackPromise };
};

// Helper function to set initial value
const setInitialValue = async (page: E2EPage, value: number | null | undefined) => {
	await page.locator('kol-input-number').evaluate((element: HTMLKolInputNumberElement, val) => {
		element._value = val;
	}, value);
};

// Helper function to get current value
const getCurrentValue = async (page: E2EPage) => {
	return await page.locator('kol-input-number').evaluate(async (element: HTMLKolInputNumberElement) => {
		return await element.getValue();
	});
};

/* Fill the input with the given value and test getValue and the payloads for onInput and onChange */
const fillAndTest = async (page: E2EPage, input: string, expectedValue: unknown) => {
	const { inputCallbackPromise, changeCallbackPromise } = await setupCallbacks(page);

	await page.locator('input').click();
	await page.locator('input').fill(input);
	await page.locator('input').press('Tab');
	const getValueResult = await getCurrentValue(page);

	expect(getValueResult).toBe(expectedValue);
	await expect(inputCallbackPromise).resolves.toBe(expectedValue);
	await expect(changeCallbackPromise).resolves.toBe(expectedValue);
};

/* Clear the input and test getValue and the payloads for onInput and onChange */
const clearAndTest = async (page: E2EPage) => {
	const { inputCallbackPromise, changeCallbackPromise } = await setupCallbacks(page);

	await page.locator('input').click();
	await page.locator('input').clear();
	await page.locator('input').press('Tab');
	const getValueResult = await getCurrentValue(page);

	expect(getValueResult).toBe(null);
	await expect(inputCallbackPromise).resolves.toBe(null);
	await expect(changeCallbackPromise).resolves.toBe(null);
};

test.describe(COMPONENT_NAME, () => {
	testInputValueReflection<HTMLKolInputNumberElement>({
		componentName: COMPONENT_NAME,
		fillAction,
		testValue: Number(TEST_VALUE),
	});

	test.describe('Callbacks and Events', () => {
		test('should call onFocus callback and emit focus event when input receives focus', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Number"></${COMPONENT_NAME}>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('input');
			await component.evaluate((element: HTMLKolInputNumberElement) => {
				element._on = { onFocus: () => ((window as unknown as Record<string, unknown>).focusCallback = true) };
				element.addEventListener('focus', () => ((window as unknown as Record<string, unknown>).focusEvent = true));
			});
			await input.focus();
			await page.waitForChanges();
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).focusCallback)).toBe(true);
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).focusEvent)).toBe(true);
		});

		test('should call onBlur callback and emit blur event when input loses focus', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Number"></${COMPONENT_NAME}><button id="next">Next</button>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('input');
			const nextButton = page.locator('#next');
			await component.evaluate((element: HTMLKolInputNumberElement) => {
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
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Number"></${COMPONENT_NAME}>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('input');
			await component.evaluate((element: HTMLKolInputNumberElement) => {
				element._on = { onClick: () => ((window as unknown as Record<string, unknown>).clickCallback = true) };
				element.addEventListener('click', () => ((window as unknown as Record<string, unknown>).clickEvent = true));
			});
			await input.click();
			await page.waitForChanges();
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).clickCallback)).toBe(true);
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).clickEvent)).toBe(true);
		});

		test('should call onInput callback and emit input event with value when value changes', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Number"></${COMPONENT_NAME}>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('input');
			await component.evaluate((element: HTMLKolInputNumberElement) => {
				element._on = { onInput: (_event: Event, value?: unknown) => ((window as unknown as Record<string, unknown>).inputValue = value) };
				element.addEventListener('input', (event: Event) => ((window as unknown as Record<string, unknown>).inputDetail = (event as CustomEvent).detail));
			});
			await input.fill(TEST_VALUE);
			await page.waitForChanges();
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).inputValue)).toBe(Number(TEST_VALUE));
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).inputDetail)).toBe(Number(TEST_VALUE));
		});

		test('should call onChange callback and emit change event with value when input is blurred', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Number"></${COMPONENT_NAME}><button id="next">Next</button>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('input');
			const nextButton = page.locator('#next');
			await component.evaluate((element: HTMLKolInputNumberElement) => {
				element._on = { onChange: (_event: Event, value?: unknown) => ((window as unknown as Record<string, unknown>).changeValue = value) };
				element.addEventListener('change', (event: Event) => ((window as unknown as Record<string, unknown>).changeDetail = (event as CustomEvent).detail));
			});
			await input.fill(TEST_VALUE);
			await page.waitForChanges();
			await nextButton.focus();
			await page.waitForChanges();
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).changeValue)).toBe(Number(TEST_VALUE));
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).changeDetail)).toBe(Number(TEST_VALUE));
		});
	});

	testInputMessage<HTMLKolInputNumberElement>(COMPONENT_NAME);
	testGetValidity<HTMLKolInputNumberElement>(COMPONENT_NAME);

	test.describe('getValidity', () => {
		test('flags an empty required field as valueMissing', async ({ page }) => {
			await page.setContent(`<${COMPONENT_NAME} _label="Number input" _required></${COMPONENT_NAME}>`);
			await page.waitForChanges();

			const validity = await page.locator(COMPONENT_NAME).evaluate((element: HTMLKolInputNumberElement) => element.getValidity());
			expect(validity?.valueMissing).toBe(true);
			expect(validity?.valid).toBe(false);
		});

		test('flags a value beyond the maximum as rangeOverflow', async ({ page }) => {
			await page.setContent(`<${COMPONENT_NAME} _label="Number input" _max="5" _value="10"></${COMPONENT_NAME}>`);
			await page.waitForChanges();

			const validity = await page.locator(COMPONENT_NAME).evaluate((element: HTMLKolInputNumberElement) => element.getValidity());
			expect(validity?.rangeOverflow).toBe(true);
			expect(validity?.valid).toBe(false);
		});
	});

	test.describe('type handling', () => {
		// HTML attribute test cases - values preserve their type as passed
		const htmlTestCases = [{ name: 'string attribute', initialValue: 1, expectedInitial: 1 }];

		for (const testCase of htmlTestCases) {
			test(`HTML: should handle ${testCase.name} type correctly`, async ({ page }) => {
				await page.setContent('<kol-input-number _label="Number input"></kol-input-number>');
				await setInitialValue(page, testCase.initialValue);

				const getValueResult = await getCurrentValue(page);
				expect(getValueResult).toBe(testCase.expectedInitial);

				// Test different user input values
				await fillAndTest(page, '0', 0);
				await clearAndTest(page);
				await fillAndTest(page, '2', 2);
			});
		}

		test('HTML: should handle null type correctly', async ({ page }) => {
			await page.setContent('<kol-input-number _label="Number input"></kol-input-number>');
			await setInitialValue(page, null);

			const getValueResult = await getCurrentValue(page);
			expect(getValueResult).toBe(null);

			// Test different user input values
			await fillAndTest(page, '0', 0);
			await clearAndTest(page);
			await fillAndTest(page, '2', 2);
		});

		test('HTML: should handle undefined type correctly', async ({ page }) => {
			await setContentWithRetry(page, '<kol-input-number _label="Number input"></kol-input-number>');
			await setInitialValue(page, undefined);

			const getValueResult = await getCurrentValue(page);
			expect(getValueResult).toBe(null);

			// Test different user input values
			await fillAndTest(page, '0', 0);
			await clearAndTest(page);
			await fillAndTest(page, '2', 2);
		});

		// React component test - numbers are passed as actual numbers
		test('React: should handle number type correctly', async ({ page }) => {
			await page.setContent(`
				<div id="root"></div>
				<script type="module">
					import React from 'https://esm.sh/react';
					import { createRoot } from 'https://esm.sh/react-dom/client';

					// Create a simple wrapper that renders a kol-input-number
					const root = createRoot(document.getElementById('root'));
					const element = React.createElement('kol-input-number', {
						_label: 'Number input',
						_value: 1
					});
					root.render(element);
				</script>
			`);
			await page.waitForChanges();

			const getValueResult = await page.locator('kol-input-number').evaluate(async (element: HTMLKolInputNumberElement) => {
				return await element.getValue();
			});
			expect(getValueResult).toBe(1);
		});
	});

	test.describe('step buttons', () => {
		test('should fire onInput when clicking step up button', async ({ page }) => {
			await page.setContent('<kol-input-number _label="Number input" _value="5"></kol-input-number>');
			await page.waitForChanges();

			// Set up onInput callback to track if it's called
			const inputCallbackPromise = page.locator('kol-input-number').evaluate((element: HTMLKolInputNumberElement) => {
				return new Promise<unknown>((resolve) => {
					element._on = {
						...element._on,
						onInput: (_event: Event, value?: unknown) => {
							resolve(value);
						},
					};
				});
			});
			await page.waitForChanges();

			// Click the step up button
			const stepUpButton = page.locator('.kol-input-number__step-button-up');
			await stepUpButton.click();
			await page.waitForChanges();

			// Verify onInput was called with the incremented value as string (HTML attribute is string)
			await expect(inputCallbackPromise).resolves.toBe(6);

			// Also verify the value was actually updated
			const currentValue = await getCurrentValue(page);
			expect(currentValue).toBe(6);
		});

		test('should fire onInput when clicking step down button', async ({ page }) => {
			await page.setContent('<kol-input-number _label="Number input" _value="5"></kol-input-number>');
			await page.waitForChanges();

			// Set up onInput callback to track if it's called
			const inputCallbackPromise = page.locator('kol-input-number').evaluate((element: HTMLKolInputNumberElement) => {
				return new Promise<unknown>((resolve) => {
					element._on = {
						...element._on,
						onInput: (_event: Event, value?: unknown) => {
							resolve(value);
						},
					};
				});
			});
			await page.waitForChanges();

			// Click the step down button
			const stepDownButton = page.locator('.kol-input-number__step-button-down');
			await stepDownButton.click();
			await page.waitForChanges();

			// Verify onInput was called with the decremented value as string (HTML attribute is string)
			await expect(inputCallbackPromise).resolves.toBe(4);

			// Also verify the value was actually updated
			const currentValue = await getCurrentValue(page);
			expect(currentValue).toBe(4);
		});

		test('should respect step size when using buttons', async ({ page }) => {
			await page.setContent('<kol-input-number _label="Number input" _value="10" _step="5"></kol-input-number>');
			await page.waitForChanges();

			// Set up onInput callback
			const inputCallbackPromise = page.locator('kol-input-number').evaluate((element: HTMLKolInputNumberElement) => {
				return new Promise<unknown>((resolve) => {
					element._on = {
						...element._on,
						onInput: (_event: Event, value?: unknown) => {
							resolve(value);
						},
					};
				});
			});
			await page.waitForChanges();

			// Click the step up button
			const stepUpButton = page.locator('.kol-input-number__step-button-up');
			await stepUpButton.click();
			await page.waitForChanges();

			// Verify onInput was called with value incremented by step size as string
			await expect(inputCallbackPromise).resolves.toBe(15);
		});

		test('HTML: should return number type when initial value was string', async ({ page }) => {
			await page.setContent('<kol-input-number _label="Number input" _value="5"></kol-input-number>');
			await page.waitForChanges();

			// Set up onInput callback
			const inputCallbackPromise = page.locator('kol-input-number').evaluate((element: HTMLKolInputNumberElement) => {
				return new Promise<unknown>((resolve) => {
					element._on = {
						...element._on,
						onInput: (_event: Event, value?: unknown) => {
							resolve(value);
						},
					};
				});
			});
			await page.waitForChanges();

			// Click the step up button
			const stepUpButton = page.locator('.kol-input-number__step-button-up');
			await stepUpButton.click();
			await page.waitForChanges();

			// Verify onInput was called with string type (since initial value was string in HTML)
			const result = await inputCallbackPromise;
			expect(result).toBe(6);
		});

		test('React: should return number type when initial value was number', async ({ page }) => {
			await page.setContent(`
				<div id="root"></div>
				<script type="module">
					import React from 'https://esm.sh/react';
					import { createRoot } from 'https://esm.sh/react-dom/client';

					const root = createRoot(document.getElementById('root'));
					const element = React.createElement('kol-input-number', {
						_label: 'Number input',
						_value: 5
					});
					root.render(element);
				</script>
			`);
			await page.waitForChanges();

			// Set up onInput callback
			const inputCallbackPromise = page.locator('kol-input-number').evaluate((element: HTMLKolInputNumberElement) => {
				return new Promise<unknown>((resolve) => {
					element._on = {
						...element._on,
						onInput: (_event: Event, value?: unknown) => {
							resolve(value);
						},
					};
				});
			});
			await page.waitForChanges();

			// Click the step up button
			const stepUpButton = page.locator('.kol-input-number__step-button-up');
			await stepUpButton.click();
			await page.waitForChanges();

			// Verify onInput was called with number type (since initial value was number in React)
			const result = await inputCallbackPromise;
			expect(result).toBe(6);
			expect(typeof result).toBe('number');
		});
	});

	testInputBehaviorContract<HTMLKolInputNumberElement>({
		componentName: COMPONENT_NAME,
		fillAction: async (input) => {
			await input.fill(TEST_VALUE);
		},
		inputSelector: 'input.kol-input[type="number"]',
		pinned: {
			edit: [
				kolEvent('focus'),
				callback('focus'),
				nativeEvent('focus'),
				kolEvent('input', 10.23),
				callback('input', 10.23),
				kolEvent('change', 10.23),
				callback('change', 10.23),
				kolEvent('blur'),
				callback('blur'),
				nativeEvent('blur'),
			],
			click: [kolEvent('focus'), callback('focus'), nativeEvent('focus'), kolEvent('click'), callback('click'), nativeEvent('click')],
			keydown: [kolEvent('focus'), callback('focus'), nativeEvent('focus'), kolEvent('keydown'), callback('keydown'), nativeEvent('keydown')],
			touchedAfterBlur: true,
			initialValue: undefined,
			formData: [],
			experimentalFormData: [['field', TEST_VALUE]],
			syncedValue: TEST_VALUE,
		},
	});
});
