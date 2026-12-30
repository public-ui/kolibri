import { expect, type Page } from '@playwright/test';
import { test } from '@stencil/playwright';

import { testInputValueReflection } from '../../e2e';
import { callback, kolEvent, nativeEvent, testInputBehaviorContract } from '../../e2e/input-behavior-contract';
import { setContentWithRetry } from '../../e2e/utils/setContentWithRetry';

const COMPONENT_NAME = 'kol-combobox';
const TEST_VALUE = 'Hello World';
const OPTIONS = ['North', 'South', 'West', 'East'];
const KEYBOARD_OPTIONS = ['North', 'South', 'West', 'East', 'Northwest', 'Southeast'];

type RecordingWindow = Window & { recorded: unknown[] };

/** The text of the focused option, `input` while the input has the focus. */
const getFocused = (page: Page) =>
	page.locator(COMPONENT_NAME).evaluate((element: HTMLElement) => {
		const active = element.shadowRoot?.activeElement;
		return active?.tagName === 'LI' ? active.textContent : (active?.tagName.toLowerCase() ?? null);
	});

const isOpen = (page: Page) => page.locator('.kol-custom-suggestions-options-group--open').isVisible();

const getOptionTexts = (page: Page) => page.locator('li.kol-custom-suggestions-option').allTextContents();

/** Records the `input` and `change` events and a form submit. */
const recordEvents = (page: Page) =>
	page.evaluate(() => {
		const recording = window as unknown as RecordingWindow;
		recording.recorded = [];
		const element = document.querySelector('kol-combobox')!;
		element.addEventListener('input', (event) => recording.recorded.push(['input', (event as CustomEvent).detail]));
		element.addEventListener('change', (event) => recording.recorded.push(['change', (event as CustomEvent).detail]));
		document.querySelector('form')?.addEventListener('submit', (event) => {
			event.preventDefault();
			recording.recorded.push(['submit']);
		});
	});

const readEvents = (page: Page) => page.evaluate(() => (window as unknown as RecordingWindow).recorded.splice(0));

test.describe(COMPONENT_NAME, () => {
	testInputValueReflection<HTMLKolComboboxElement>({
		componentName: COMPONENT_NAME,
		testValue: TEST_VALUE,
	});

	test.describe('Callbacks and Events', () => {
		test('should call onFocus callback when input receives focus', async ({ page }) => {
			await page.setContent(`<kol-combobox _label="Input" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
			const component = page.locator('kol-combobox');
			const input = page.locator('input.kol-combobox__input');

			let focusCallbackFired = false;
			let focusEventFired = false;

			await component.evaluate((element: HTMLKolComboboxElement) => {
				element._on = {
					onFocus: () => {
						(window as any).focusCallbackFired = true;
					},
				};
				element.addEventListener('focus', () => {
					(window as any).focusEventFired = true;
				});
			});

			await input.focus();
			await page.waitForChanges();

			focusCallbackFired = await page.evaluate(() => (window as any).focusCallbackFired);
			focusEventFired = await page.evaluate(() => (window as any).focusEventFired);

			await expect(focusCallbackFired).toBe(true);
			await expect(focusEventFired).toBe(true);
		});

		test('should call onClick callback when input is clicked', async ({ page }) => {
			await page.setContent(`<kol-combobox _label="Input" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
			const component = page.locator('kol-combobox');
			const input = page.locator('input.kol-combobox__input');

			let clickCallbackFired = false;
			let clickEventFired = false;

			await component.evaluate((element: HTMLKolComboboxElement) => {
				element._on = {
					onClick: () => {
						(window as any).clickCallbackFired = true;
					},
				};
				element.addEventListener('click', () => {
					(window as any).clickEventFired = true;
				});
			});

			await input.click();
			await page.waitForChanges();

			clickCallbackFired = await page.evaluate(() => (window as any).clickCallbackFired);
			clickEventFired = await page.evaluate(() => (window as any).clickEventFired);

			await expect(clickCallbackFired).toBe(true);
			await expect(clickEventFired).toBe(true);
		});

		test('should call onInput callback when input value changes', async ({ page }) => {
			await page.setContent(`<kol-combobox _label="Input" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
			const component = page.locator('kol-combobox');
			const input = page.locator('input.kol-combobox__input');

			let inputCallbackValue: unknown;
			let inputEventValue: unknown;

			await component.evaluate((element: HTMLKolComboboxElement) => {
				element._on = {
					onInput: (_event: Event, value?: unknown) => {
						(window as any).inputCallbackValue = value;
					},
				};
				element.addEventListener('input', (event: Event) => {
					(window as any).inputEventValue = (event as CustomEvent).detail;
				});
			});

			await input.fill(TEST_VALUE);
			await page.waitForChanges();

			inputCallbackValue = await page.evaluate(() => (window as any).inputCallbackValue);
			inputEventValue = await page.evaluate(() => (window as any).inputEventValue);

			await expect(inputCallbackValue).toBe(TEST_VALUE);
			await expect(inputEventValue).toBe(TEST_VALUE);
		});

		test('should call onChange callback when value is committed', async ({ page }) => {
			await page.setContent(`<kol-combobox _label="Input" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
			const component = page.locator('kol-combobox');
			const input = page.locator('input.kol-combobox__input');

			let changeCallbackValue: unknown;
			let changeEventValue: unknown;

			await component.evaluate((element: HTMLKolComboboxElement) => {
				element._on = {
					onChange: (_event: Event, value?: unknown) => {
						(window as any).changeCallbackValue = value;
					},
				};
				element.addEventListener('change', (event: Event) => {
					(window as any).changeEventValue = (event as CustomEvent).detail;
				});
			});

			// Commit a value through the listbox: open it, focus the first option ('North') and select it with Enter.
			// This exercises the component's actual commit path (selectOption) and avoids relying on the
			// browser's native change-on-Enter, which the combobox suppresses via preventDefault.
			await input.focus();
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('Enter');
			await page.waitForChanges();

			changeCallbackValue = await page.evaluate(() => (window as any).changeCallbackValue);
			changeEventValue = await page.evaluate(() => (window as any).changeEventValue);

			await expect(changeCallbackValue).toBe('North');
			await expect(changeEventValue).toBe('North');
		});
	});

	test('should fire input and change events', async ({ page }) => {
		await page.setContent(`<kol-combobox _label="Input" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
		const input = page.locator('input.kol-combobox__input');

		await input.fill(TEST_VALUE);
		await expect(input).toHaveValue(TEST_VALUE);
	});

	test('should open listbox when button is clicked', async ({ page }) => {
		await page.setContent(`<kol-combobox _label="Input" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
		const input = page.locator('input.kol-combobox__input');
		await input.focus();
		await page.keyboard.press('ArrowDown');
		const listbox = page.locator('.kol-custom-suggestions-options-group');
		await expect(listbox).toBeVisible();
	});

	test('names the toggle button and reflects the state of the listbox on it', async ({ page }) => {
		await page.setContent(`<kol-combobox _label="Input" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
		const toggle = page.locator('button.kol-combobox-toggle');
		const listboxId = await page.locator('.kol-custom-suggestions-options-group').getAttribute('id');
		await expect(toggle).toHaveAccessibleName(/\S/);
		await expect(toggle).toHaveAttribute('aria-controls', listboxId!);
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
		await toggle.click();
		await expect(toggle).toHaveAttribute('aria-expanded', 'true');
		await toggle.click();
		await expect(toggle).toHaveAttribute('aria-expanded', 'false');
	});

	test('announces list autocompletion only', async ({ page }) => {
		await page.setContent(`<kol-combobox _label="Direction" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
		const input = page.locator('input.kol-combobox__input');
		await input.focus();
		await page.keyboard.press('ArrowDown');

		await expect(input).toHaveAttribute('aria-autocomplete', 'list');
	});

	test('keeps the internal aria-controls relation of the input across renders', async ({ page }) => {
		await page.setContent(`<kol-combobox _label="Direction" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
		const input = page.locator('input.kol-combobox__input');
		await page.waitForChanges();
		// The shared form-field sync writes element references only for an external _ariaControls
		// value; the input's own relation to the listbox must survive it.
		const listboxId = await page.locator('.kol-custom-suggestions-options-group').getAttribute('id');
		await expect(input).toHaveAttribute('aria-controls', listboxId!);
		await input.press('ArrowDown');
		await expect(input).toHaveAttribute('aria-controls', listboxId!);
	});

	test('names the listbox by the label of the field', async ({ page }) => {
		await page.setContent(`<kol-combobox _label="Direction" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
		const input = page.locator('input.kol-combobox__input');
		await input.focus();
		await page.keyboard.press('ArrowDown');

		await expect(page.getByRole('listbox')).toHaveAccessibleName('Direction');
	});

	test('should close listbox when pressing Escape', async ({ page }) => {
		await page.setContent(`<kol-combobox _label="Input" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
		const input = page.locator('input.kol-combobox__input');
		await input.focus();
		await page.keyboard.press('ArrowDown');
		await input.press('Escape');
		const listbox = page.locator('.kol-custom-suggestions-options-group--open');
		await expect(listbox).toHaveCount(0);
	});

	test('should select option with Enter key', async ({ page }) => {
		await page.setContent(`<kol-combobox _label="Input" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
		const input = page.locator('input.kol-combobox__input');
		await input.focus();
		await page.keyboard.press('ArrowDown');
		await page.keyboard.press('Enter');

		await expect(input).toHaveValue('North');
	});

	test('should filter suggestions based on input', async ({ page }) => {
		await page.setContent(`<kol-combobox _label="Input"></kol-combobox>`);
		await page.evaluate(() => {
			const combobox = document.querySelector('kol-combobox');
			if (combobox) combobox._suggestions = ['North', 'South', 'West', 'East'];
		});
		const input = page.locator('input.kol-combobox__input');
		await input.focus();
		await input.fill('SOU');

		await page.waitForChanges();
		await page.waitForTimeout(300);
		const suggestions = page.locator('.kol-custom-suggestions-options-group li');
		await expect(suggestions).toHaveCount(1);
		await expect(suggestions.first()).toHaveText('South');
	});

	test('should disable interaction when _disabled is true', async ({ page }) => {
		await page.setContent(`<kol-combobox _label="Input" _disabled _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
		const input = page.locator('input.kol-combobox__input');
		await expect(input).toBeDisabled();
		const listbox = page.locator('.kol-custom-suggestions-options-group--open');
		await expect(listbox).toHaveCount(0);
	});

	test('should clear input when clear button is clicked', async ({ page }) => {
		await page.setContent(`<kol-combobox _label="Input" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
		const input = page.locator('input.kol-combobox__input');
		const clearButton = page.locator('.kol-combobox__delete');

		await input.fill('North');
		await expect(input).toHaveValue('North');

		await clearButton.click();

		await expect(input).toHaveValue('');

		const listbox = page.locator('.kol-custom-suggestions-options-group--open');
		await expect(listbox).toHaveCount(0);
	});

	test('focus input > tab > focus clear button > space > clears input', async ({ page }) => {
		await page.setContent(`<kol-combobox _label="Input" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
		const input = page.locator('input.kol-combobox__input');
		const clearButton = page.locator('.kol-combobox__delete button');

		await input.fill('North');
		await expect(clearButton).toBeVisible();
		await input.focus();
		await page.keyboard.press('Tab');
		await expect(clearButton).toBeFocused();
		await page.keyboard.press(' ');

		await expect(input).toHaveValue('');
		await expect(input).toBeFocused();
	});

	test('focus input > tab > focus clear button > enter > clears input', async ({ page }) => {
		await page.setContent(`<kol-combobox _label="Input" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);
		const input = page.locator('input.kol-combobox__input');
		const clearButton = page.locator('.kol-combobox__delete button');

		await input.fill('North');
		await expect(clearButton).toBeVisible();
		await input.focus();
		await page.keyboard.press('Tab');
		await expect(clearButton).toBeFocused();
		await page.keyboard.press('Enter');

		await expect(input).toHaveValue('');
		await expect(input).toBeFocused();
	});

	test('should open suggestions and select first option with keyboard after clearing via clear button', async ({ page }) => {
		await page.setContent(`<kol-combobox _label="Input" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>`);

		const input = page.locator('input.kol-combobox__input');
		const clearButton = page.locator('.kol-combobox__delete');
		const listbox = page.locator('.kol-custom-suggestions-options-group--open');

		await input.fill('North');
		await clearButton.click();

		await expect(input).toHaveValue('');
		await expect(input).toBeFocused();

		await page.keyboard.press('ArrowDown');

		await expect(listbox).toBeVisible();

		await page.keyboard.press('Enter');

		await expect(input).toHaveValue('North');
	});

	test('should not emit onBlur callback when focus moves from input to clear button', async ({ page }) => {
		await page.setContent(`<kol-combobox _label="Input" _suggestions=${JSON.stringify(OPTIONS)} _value="North"></kol-combobox>`);
		const component = page.locator('kol-combobox');
		const input = page.locator('input.kol-combobox__input');
		const clearButton = page.locator('.kol-combobox__delete button');

		let blurCallbackFired = false;
		let blurEventFired = false;

		await component.evaluate((element: HTMLKolComboboxElement) => {
			(window as any).blurCallbackFired = false;
			(window as any).blurEventFired = false;
			element._on = {
				onBlur: () => {
					(window as any).blurCallbackFired = true;
				},
			};
			element.addEventListener('blur', () => {
				(window as any).blurEventFired = true;
			});
		});

		await page.waitForChanges();

		// Focus input
		await input.focus();
		await page.waitForChanges();

		// Verify input has focus (check in shadowRoot)
		const hasInputFocus = await input.evaluate((el) => {
			const root = el.getRootNode() as ShadowRoot | Document;
			return root.activeElement === el;
		});
		expect(hasInputFocus).toBe(true);

		// The focus moves from the input to the clear button and back, so it never leaves the field.
		await clearButton.click();
		await page.waitForChanges();

		// Check if blur was fired
		blurCallbackFired = await page.evaluate(() => (window as any).blurCallbackFired);
		blurEventFired = await page.evaluate(() => (window as any).blurEventFired);

		expect(blurCallbackFired).toBe(false);
		expect(blurEventFired).toBe(false);
	});

	test('should emit onBlur when Tab to next element', async ({ page }) => {
		await page.setContent(`
			<kol-combobox _label="Input" _suggestions=${JSON.stringify(OPTIONS)}></kol-combobox>
			<button id="next-button">Next Button</button>
		`);
		const component = page.locator('kol-combobox');
		const input = page.locator('input.kol-combobox__input');
		const nextButton = page.locator('#next-button');

		let blurCallbackFired = false;

		await component.evaluate((element: HTMLKolComboboxElement) => {
			element._on = {
				onBlur: () => {
					(window as any).blurCallbackFired = true;
				},
			};
		});

		await page.waitForChanges();

		// Focus input
		await input.focus();
		await page.waitForChanges();

		// Tab to next button
		await page.keyboard.press('Tab');
		await page.waitForChanges();

		// Verify next button has focus
		const nextButtonHasFocus = await nextButton.evaluate((el) => el === document.activeElement);
		expect(nextButtonHasFocus).toBe(true);

		// Blur SHOULD have fired
		blurCallbackFired = await page.evaluate(() => (window as any).blurCallbackFired);
		await expect(blurCallbackFired).toBe(true);
	});

	testInputBehaviorContract<HTMLKolComboboxElement>({
		additionalProperties: `_suggestions='${JSON.stringify(OPTIONS)}'`,
		componentName: COMPONENT_NAME,
		fillAction: async (input) => {
			await input.fill(TEST_VALUE);
		},
		inputSelector: 'input.kol-combobox__input',
		pinned: {
			edit: [
				kolEvent('focus'),
				callback('focus'),
				nativeEvent('focus'),
				kolEvent('input', TEST_VALUE),
				callback('input', TEST_VALUE),
				kolEvent('change', TEST_VALUE),
				callback('change', TEST_VALUE),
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

	test.describe('Keyboard and mouse', () => {
		test.beforeEach(async ({ page }) => {
			await setContentWithRetry(page, `<form><kol-combobox _label="Input" _suggestions='${JSON.stringify(KEYBOARD_OPTIONS)}'></kol-combobox></form>`);
			await recordEvents(page);
			await page.locator('input.kol-combobox__input').focus();
		});

		test('moves through the options with the arrow keys, Home, End, PageUp and PageDown', async ({ page }) => {
			const steps: [string, string | null][] = [
				['ArrowDown', 'North'],
				['ArrowDown', 'South'],
				['End', 'Southeast'],
				['ArrowDown', 'North'],
				['Home', 'North'],
				['PageDown', 'North'],
				['PageUp', 'Southeast'],
				['ArrowUp', 'Northwest'],
			];
			for (const [key, focused] of steps) {
				await page.keyboard.press(key);
				await page.waitForChanges();
				expect([key, await getFocused(page)]).toEqual([key, focused]);
			}
			expect(await isOpen(page)).toBe(true);
		});

		test('focuses the first option starting with a typed character', async ({ page }) => {
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('e');
			await page.waitForChanges();
			expect(await getFocused(page)).toBe('East');
			await page.keyboard.press('s');
			await page.waitForChanges();
			expect(await getFocused(page)).toBe('South');
		});

		test('closes with Escape and reopens with ArrowUp at the last option', async ({ page }) => {
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('Escape');
			await page.waitForChanges();
			expect([await isOpen(page), await getFocused(page)]).toEqual([false, 'input']);
			await page.keyboard.press('ArrowUp');
			await page.waitForChanges();
			expect([await isOpen(page), await getFocused(page)]).toEqual([true, 'Southeast']);
		});

		test('moves the caret with Home and End while the list is closed', async ({ page }) => {
			const input = page.locator('input.kol-combobox__input');
			await input.fill('xyz');
			await page.waitForChanges();
			expect(await isOpen(page)).toBe(false);
			await page.keyboard.press('Home');
			expect(await input.evaluate((element: HTMLInputElement) => element.selectionStart)).toBe(0);
			await page.keyboard.press('End');
			expect(await input.evaluate((element: HTMLInputElement) => element.selectionStart)).toBe(3);
		});

		test('gives each option an ID that is unique per field', async ({ page }) => {
			await page.keyboard.press('ArrowDown');
			await page.waitForChanges();
			const ids = await page.locator('li.kol-custom-suggestions-option').evaluateAll((elements) => elements.map((element) => element.id));
			expect(new Set(ids).size).toBe(KEYBOARD_OPTIONS.length);
			expect(ids.every((id) => /^combobox-option-\d+-/.test(id))).toBe(true);
		});

		test('selects with Space and Enter without submitting the form, and reopens with Enter', async ({ page }) => {
			const component = page.locator(COMPONENT_NAME);
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('Space');
			await page.waitForChanges();
			expect(await readEvents(page)).toEqual([
				['input', 'South'],
				['change', 'South'],
			]);

			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('Enter');
			await page.waitForChanges();
			expect(await readEvents(page)).toEqual([
				['input', 'West'],
				['change', 'West'],
			]);
			expect([await isOpen(page), await getFocused(page)]).toEqual([false, 'input']);
			expect(await component.evaluate((element: HTMLKolComboboxElement) => element.getValue())).toBe('West');
			expect(await component.evaluate((element: HTMLKolComboboxElement) => element._value)).toBe('West');

			await page.keyboard.press('Enter');
			await page.waitForChanges();
			expect([await isOpen(page), await getFocused(page)]).toEqual([true, 'West']);
			expect(await readEvents(page)).toEqual([]);
		});

		test('takes the marked option as the value with Tab, before the focus moves on', async ({ page }) => {
			await page.keyboard.type('so');
			await page.keyboard.press('ArrowDown');
			await page.waitForChanges();
			expect(await getFocused(page)).toBe('South');
			await readEvents(page);

			await page.keyboard.press('Tab');
			await page.waitForChanges();
			expect(await readEvents(page)).toEqual([
				['input', 'South'],
				['change', 'South'],
			]);
			expect([await isOpen(page), await getFocused(page)]).toEqual([false, 'button']);
			await expect(page.locator('input.kol-combobox__input')).toHaveValue('South');
			expect(await page.locator(COMPONENT_NAME).evaluate((element: HTMLKolComboboxElement) => element.getValue())).toBe('South');
		});

		for (const [key, target] of [
			['Tab', 'next'],
			['Shift+Tab', 'previous'],
		]) {
			test(`takes the marked option and leaves the field with ${key}, reporting the blur last`, async ({ page }) => {
				await page.locator('form').evaluate((form) => {
					form.insertAdjacentHTML('beforebegin', '<button id="previous">Previous</button>');
					form.insertAdjacentHTML('afterend', '<button id="next">Next</button>');
				});
				await page.locator(COMPONENT_NAME).evaluate((element: HTMLKolComboboxElement) => {
					element._hasClearButton = false;
					element._on = { onBlur: () => (window as unknown as RecordingWindow).recorded.push(['blur']) };
				});
				await page.locator('input.kol-combobox__input').focus();
				await page.keyboard.press('ArrowDown');
				await page.keyboard.press('ArrowDown');
				await page.waitForChanges();
				await readEvents(page);

				await page.keyboard.press(key);
				await page.waitForChanges();
				expect(await page.evaluate(() => document.activeElement?.id)).toBe(target);
				expect(await readEvents(page)).toEqual([['input', 'South'], ['change', 'South'], ['blur']]);
			});
		}

		test('keeps the typed text with Tab while no option is marked', async ({ page }) => {
			await page.keyboard.type('so');
			await page.waitForChanges();
			expect(await isOpen(page)).toBe(true);
			await readEvents(page);

			await page.keyboard.press('Tab');
			await page.waitForChanges();
			expect(await readEvents(page)).toEqual([['change', 'so']]);
			expect(await isOpen(page)).toBe(false);
			await expect(page.locator('input.kol-combobox__input')).toHaveValue('so');
		});

		test('reports nothing with Tab while the marked option is already the value', async ({ page }) => {
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('Enter');
			await page.waitForChanges();
			await readEvents(page);

			await page.keyboard.press('Enter');
			await page.waitForChanges();
			expect(await getFocused(page)).toBe('North');
			await page.keyboard.press('Tab');
			await page.waitForChanges();
			expect(await readEvents(page)).toEqual([]);
			expect(await isOpen(page)).toBe(false);
		});

		test('keeps the value with Tab after new suggestions reopened the list', async ({ page }) => {
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('Enter');
			await page.waitForChanges();
			await readEvents(page);

			await page.locator(COMPONENT_NAME).evaluate((element: HTMLKolComboboxElement, options: string[]) => {
				element._suggestions = options;
			}, KEYBOARD_OPTIONS);
			await page.waitForChanges();
			expect([await isOpen(page), await getFocused(page), await getOptionTexts(page)]).toEqual([true, 'input', ['South', 'Southeast']]);

			await page.keyboard.press('Tab');
			await page.waitForChanges();
			expect(await readEvents(page)).toEqual([]);
			await expect(page.locator('input.kol-combobox__input')).toHaveValue('South');
		});

		test('opens on matching input and closes without a match', async ({ page }) => {
			const input = page.locator('input.kol-combobox__input');
			await input.fill('so');
			await page.waitForChanges();
			expect([await isOpen(page), await getOptionTexts(page)]).toEqual([true, ['South', 'Southeast']]);
			await input.fill('gam');
			await page.waitForChanges();
			expect([await isOpen(page), await getOptionTexts(page)]).toEqual([false, []]);
		});

		test('clears the value with the clear button, keeps the focus on the input and closes the list', async ({ page }) => {
			await page.locator('input.kol-combobox__input').fill('North');
			await readEvents(page);
			await page.locator('.kol-combobox__delete button').click();
			await page.waitForChanges();
			// The click commits the typed text first (native `change` of the input), then clears it.
			expect(await readEvents(page)).toEqual([
				['change', 'North'],
				['input', ''],
				['change', ''],
			]);
			expect([await isOpen(page), await getFocused(page)]).toEqual([false, 'input']);
			expect(await page.locator('input.kol-combobox__input').inputValue()).toBe('');
		});
	});

	test.describe('Suggestions set as a JSON attribute after load', () => {
		test('renders the options immediately, before any filtering', async ({ page }) => {
			await page.setContent('<kol-combobox _label="Input"></kol-combobox>');
			const component = page.locator('kol-combobox');

			await component.evaluate((element: HTMLKolComboboxElement, options: string[]) => {
				element.setAttribute('_suggestions', JSON.stringify(options));
			}, OPTIONS);
			await page.waitForChanges();

			const input = page.locator('input.kol-combobox__input');
			await input.focus();
			await input.press('ArrowDown');
			await page.waitForChanges();
			expect(await isOpen(page)).toBe(true);
			expect(await getOptionTexts(page)).toEqual(OPTIONS);
		});
	});
});
