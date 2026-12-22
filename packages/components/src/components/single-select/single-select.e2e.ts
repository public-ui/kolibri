import { expect, type Page } from '@playwright/test';
import { test } from '@stencil/playwright';

import { testInputValueReflection } from '../../e2e';
import { getAriaDetailsRefIds } from '../../e2e/aria-details';
import { callback, kolEvent, nativeEvent, testInputBehaviorContract } from '../../e2e/input-behavior-contract';
import { testInputMessage } from '../../e2e/input-msg';
import type { FillAction } from '../../e2e/utils/FillAction';
import { setContentWithRetry } from '../../e2e/utils/setContentWithRetry';

const COMPONENT_NAME = 'kol-single-select';
const TEST_VALUE = 'E';
const TEST_LABEL = 'East';
const OPTIONS = [
	{ label: 'North', value: 'N' },
	{ label: 'South', value: 'S' },
	{ label: 'West', value: 'W' },
	{ label: 'East', value: 'E' },
];
const OPTIONS_ATTRIBUTE = `_options='${JSON.stringify(OPTIONS)}'`;
const KEYBOARD_OPTIONS = [
	{ label: 'Alpha', value: 'a' },
	{ label: 'Beta', value: 'b', disabled: true },
	{ label: 'Gamma', value: 'g' },
	{ label: 'Delta', value: 'd' },
	{ label: 'Epsilon', value: 'e' },
];

type RecordingWindow = Window & { recorded: unknown[] };

/**
 * The text of the focused option, `trigger` while the trigger input has the focus, `input` while
 * the search input has the focus and the tag name of anything else.
 */
const getFocused = (page: Page) =>
	page.locator(COMPONENT_NAME).evaluate((element: HTMLElement) => {
		const active = element.shadowRoot?.activeElement;
		if (active?.tagName === 'LI') {
			return active.textContent;
		}
		const className = typeof active?.className === 'string' ? active.className : '';
		if (className.includes('kol-single-select__search-input')) {
			return 'input';
		}
		if (className.includes('kol-single-select__input')) {
			return 'trigger';
		}
		return active?.tagName.toLowerCase() ?? null;
	});

const isOpen = (page: Page) => page.locator('.kol-custom-suggestions-options-group--open').isVisible();

/** The text of the option the search field points at via `aria-activedescendant`, `input` without one. */
const getActiveOptionText = (page: Page) =>
	page.locator(COMPONENT_NAME).evaluate((element: HTMLElement) => {
		const activeId = element.shadowRoot?.querySelector('.kol-single-select__search-input')?.getAttribute('aria-activedescendant');
		return activeId ? (element.shadowRoot?.querySelector(`#${activeId}`)?.textContent ?? null) : 'input';
	});

const getOptionTexts = (page: Page) => page.locator('li.kol-custom-suggestions-option').allTextContents();

/** Records the KoliBri `input` and `change` events and a form submit. */
const recordEvents = (page: Page) =>
	page.evaluate(() => {
		const recording = window as unknown as RecordingWindow;
		recording.recorded = [];
		const element = document.querySelector('kol-single-select')!;
		element.addEventListener('input', (event) => {
			if (event instanceof CustomEvent) recording.recorded.push(['input', event.detail]);
		});
		element.addEventListener('change', (event) => {
			if (event instanceof CustomEvent) recording.recorded.push(['change', event.detail]);
		});
		document.querySelector('form')?.addEventListener('submit', (event) => {
			event.preventDefault();
			recording.recorded.push(['submit']);
		});
	});

const readEvents = (page: Page) => page.evaluate(() => (window as unknown as RecordingWindow).recorded.splice(0));
const fillAction: FillAction = async (page) => {
	const input = page.locator('.kol-single-select__input');
	await input.click();
	await page.getByRole('listbox').getByText(TEST_LABEL).click({ force: true });
};

test.describe(COMPONENT_NAME, () => {
	testInputValueReflection<HTMLKolSingleSelectElement>({
		additionalProperties: OPTIONS_ATTRIBUTE,
		componentName: COMPONENT_NAME,
		fillAction,
		testValue: TEST_VALUE,
	});
	testInputMessage<HTMLKolSingleSelectElement>(COMPONENT_NAME);

	test.describe('kol-single-select additional interactions', () => {
		test('should open listbox on button click and close on ESC', async ({ page }) => {
			await setContentWithRetry(page, `<kol-single-select _label="Input" _options='${JSON.stringify(OPTIONS)}'></kol-single-select>`);

			const input = page.locator('.kol-single-select__input');
			await input.click();

			await expect(page.getByRole('listbox')).toBeVisible();

			await page.keyboard.press('Escape');
			await page.keyboard.press('Escape');

			await expect(page.getByRole('listbox')).toHaveCount(0);
		});

		test('should move focus with arrow keys and select with Enter & close list', async ({ page }) => {
			await setContentWithRetry(page, `<kol-single-select _label="Input" _options='${JSON.stringify(OPTIONS)}'></kol-single-select>`);

			const input = page.locator('.kol-single-select__input');
			await input.click();

			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('Enter');

			const value = await page.locator('kol-single-select').evaluate((element) => (element as HTMLKolSingleSelectElement)._value);
			expect(value).toBe('S');

			await expect(page.getByRole('listbox')).toHaveCount(0);
		});

		test('should filter options when typing and select the filtered one', async ({ page }) => {
			await setContentWithRetry(page, `<kol-single-select _label="Input" _options='${JSON.stringify(OPTIONS)}'></kol-single-select>`);
			const input = page.locator('.kol-single-select__input');
			const search = page.locator('.kol-single-select__search-input');
			await input.click();

			await search.fill('We');

			await expect(page.getByText('West')).toBeVisible();
			await expect(page.getByText('North')).toHaveCount(0);

			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('Enter');

			const value = await page.locator('kol-single-select').evaluate((element) => (element as HTMLKolSingleSelectElement)._value);
			expect(value).toBe('W');
		});

		test('removes the selection and clears the input text when clear button is clicked', async ({ page }) => {
			await setContentWithRetry(page, `<kol-single-select _label="Input" _options='${JSON.stringify(OPTIONS)}' ></kol-single-select>`);
			const input = page.locator('.kol-single-select__input');
			const clearButton = page.locator('.kol-single-select__delete button');
			await input.click();

			await page.getByRole('listbox').getByText(TEST_LABEL).click({ force: true });

			await expect(input).toHaveText(TEST_LABEL);
			await page.waitForChanges();
			await page.waitForTimeout(500);

			await expect(clearButton).toHaveCount(1);
			await clearButton.click();

			await expect(input).toHaveText('');
			const value = await page.locator('kol-single-select').evaluate((element) => (element as HTMLKolSingleSelectElement)._value);
			expect(value).toBeNull();
		});

		test('should not render clear button when _hasClearButton is false', async ({ page }) => {
			// Use setContent like other tests to ensure proper setup
			await setContentWithRetry(page, `<kol-single-select _label="Input" _options='${JSON.stringify(OPTIONS)}'></kol-single-select>`);

			// Set _hasClearButton to false after component is loaded
			await page.evaluate(() => {
				const el = document.querySelector('kol-single-select') as HTMLElement & { _hasClearButton: boolean };
				el._hasClearButton = false;
			});

			const input = page.locator('.kol-single-select__input');
			await input.click();

			// Select a value to potentially trigger clear button
			await page.getByRole('listbox').getByText(TEST_LABEL).click({ force: true });
			await expect(input).toHaveText(TEST_LABEL);

			const clearButton = page.locator('.kol-single-select__delete button');
			await expect(clearButton).not.toBeVisible();
		});

		test('should select the active option with Enter & close list', async ({ page }) => {
			await setContentWithRetry(page, `<kol-single-select _label="Input" _options='${JSON.stringify(OPTIONS)}'></kol-single-select>`);
			const input = page.locator('.kol-single-select__input');
			const search = page.locator('.kol-single-select__search-input');
			await input.click();

			await page.keyboard.press('ArrowDown');
			await search.press('Enter');

			await expect(page.locator('kol-single-select')).toHaveJSProperty('_value', 'N');

			await expect(page.getByRole('listbox')).toHaveCount(0);
		});

		test('should disable interaction when _disabled is true', async ({ page }) => {
			await setContentWithRetry(page, `<kol-single-select _label="Input" _disabled="true" _options='${JSON.stringify(OPTIONS)}'></kol-single-select>`);

			await expect(page.locator('.kol-single-select__input')).toBeDisabled();

			const listbox = page.locator('.kol-custom-suggestions-options-group--open');
			await expect(listbox).toHaveCount(0);
		});

		test('should not select a disabled option via hover and Enter', async ({ page }) => {
			const options = [
				{ label: 'North', value: 'N' },
				{ label: 'South', value: 'S', disabled: true },
			];
			await setContentWithRetry(page, `<kol-single-select _label="Input" _options='${JSON.stringify(options)}'></kol-single-select>`);

			const input = page.locator('.kol-single-select__input');
			await input.click();
			await expect(page.getByRole('listbox')).toBeVisible();

			/* Hovering moved the focused index onto the disabled option, and Enter then selected it —
			   the click, focus and keydown handlers all refuse it, this path has to as well. */
			await page.getByRole('listbox').getByText('South').hover({ force: true });
			await input.press('Enter');
			await page.waitForChanges();

			await expect(page.locator('kol-single-select')).not.toHaveJSProperty('_value', 'S');
		});

		test('should display no results message when input does not match', async ({ page }) => {
			await setContentWithRetry(page, `<kol-single-select _label="Test" _options='[{"label":"North","value":"N"}]'></kol-single-select>`);
			const input = page.locator('.kol-single-select__input');
			const search = page.locator('.kol-single-select__search-input');
			await input.click();
			await search.fill('Something');
			const noResult = page.locator('.kol-single-select__no-results-message');
			await expect(noResult).toHaveText('Keine Ergebnisse gefunden.');
			await expect(noResult).toBeVisible();
		});

		test('announces the no results message outside of the listbox, which stays empty', async ({ page }) => {
			await setContentWithRetry(page, `<kol-single-select _label="Test" _options='[{"label":"North","value":"N"}]'></kol-single-select>`);
			const input = page.locator('.kol-single-select__input');
			await input.click();
			await page.locator('.kol-single-select__search-input').fill('Something');

			await expect(page.getByRole('status')).toHaveText('Keine Ergebnisse gefunden.');
			await expect(page.locator('[role="listbox"] [role="alert"]')).toHaveCount(0);
			await expect(page.getByRole('listbox')).not.toContainText('Keine Ergebnisse gefunden.');
			await expect(page.locator('.kol-single-select__no-results-message')).toBeVisible();
		});

		test('keeps the field width when the selection changes and stays within a narrow column', async ({ page }) => {
			const options = [
				{ label: 'Short', value: 's' },
				{ label: 'A considerably longer option label than the others', value: 'l' },
			];
			await setContentWithRetry(
				page,
				`<div style="display: inline-block"><kol-single-select id="auto" _label="Auto" _options='${JSON.stringify(options)}'></kol-single-select></div>
				<div style="width: 120px"><kol-single-select id="narrow" _label="Narrow" _options='${JSON.stringify(options)}'></kol-single-select></div>`,
			);
			const select = async (id: string, value: string) => {
				await page.evaluate(
					([elementId, newValue]) => {
						(document.getElementById(elementId) as HTMLElement & { _value: string })._value = newValue;
					},
					[id, value],
				);
				await expect(page.locator(`#${id} .kol-single-select__value`)).toBeVisible();
			};
			const triggerWidth = async (id: string) => (await page.locator(`#${id} .kol-single-select__input`).boundingBox())?.width;

			await select('auto', 's');
			const widthWithShortLabel = await triggerWidth('auto');
			await select('auto', 'l');
			expect(await triggerWidth('auto')).toBe(widthWithShortLabel);

			await select('narrow', 'l');
			const host = await page.locator('#narrow').boundingBox();
			const trigger = await page.locator('#narrow .kol-single-select__input').boundingBox();
			expect(trigger!.x + trigger!.width).toBeLessThanOrEqual(host!.x + host!.width);
		});

		test('keeps the open picker inside a narrow scroll container without a horizontal scrollbar', async ({ page }) => {
			await page.setViewportSize({ width: 800, height: 600 });
			const options = [
				{ label: 'Short', value: 's' },
				{ label: 'Lorem ipsum dolor sit amet, consetetur sadipscing elitr, sed diam nonumy eirmod tempor invidunt ut labore', value: 'l' },
			];
			await setContentWithRetry(
				page,
				`<div id="scroller" style="margin-left: 200px; width: 500px; height: 500px; overflow: auto">
					<div style="margin-left: 250px; width: 230px"><kol-single-select _label="Far" _options='${JSON.stringify(options)}'></kol-single-select></div>
				</div>`,
			);

			await page.locator('.kol-single-select__input').click();
			await expect(page.locator('.kol-single-select__search-input')).toBeFocused();

			const scroller = page.locator('#scroller');
			expect(await scroller.evaluate((el) => ({ scrollLeft: el.scrollLeft, overflow: el.scrollWidth - el.clientWidth }))).toEqual({
				scrollLeft: 0,
				overflow: 0,
			});
			const area = (await scroller.boundingBox())!;
			const picker = (await page.locator('.kol-single-select__picker').boundingBox())!;
			expect(picker.x).toBeGreaterThanOrEqual(area.x);
			expect(picker.x + picker.width).toBeLessThanOrEqual(area.x + area.width);
		});

		test('names the listbox by the label of the field', async ({ page }) => {
			await setContentWithRetry(page, `<kol-single-select _label="Direction" _options='${JSON.stringify(OPTIONS)}'></kol-single-select>`);
			await page.locator('.kol-single-select__input').click();

			await expect(page.getByRole('listbox')).toHaveAccessibleName('Direction');
		});

		test('should only trigger onChange when the value actually changes', async ({ page }) => {
			await setContentWithRetry(page, `<kol-single-select _label="Input" _options='${JSON.stringify(OPTIONS)}' ></kol-single-select>`);

			const input = page.locator('.kol-single-select__input');
			const singleSelect = page.locator('kol-single-select');

			// Setup simple change counter
			await singleSelect.evaluate((element) => {
				const el = element as HTMLElement & { _changeCount: number };
				el._changeCount = 0;

				(element as HTMLKolSelectElement)._on = {
					onChange: () => {
						el._changeCount++;
					},
				};
			});

			// Helper to get counter
			const getChangeCount = async () => {
				return await singleSelect.evaluate((el) => {
					return (el as HTMLElement & { _changeCount: number })._changeCount || 0;
				});
			};

			// 1) Select value -> the change follows when the focus leaves the field (counter = 1)
			await input.click();
			await page.getByRole('listbox').getByText(TEST_LABEL).click({ force: true });
			expect(await getChangeCount()).toBe(0);

			// 2) Click on free space -> the focus leaves the field and the pending change is reported
			await page.click('html', { position: { x: 0, y: 0 } });
			await expect.poll(getChangeCount).toBe(1);
		});
	});

	test.describe('_ariaDetails', () => {
		test('sets the element reference on the native input', async ({ page }) => {
			await page.setContent(`
				<kol-single-select _label="Select option" _aria-details="select-details" _options='${JSON.stringify(OPTIONS)}'></kol-single-select>
				<div id="select-details">Choose one of these options carefully</div>
			`);
			await page.waitForChanges();

			const host = page.locator(COMPONENT_NAME);
			expect(await host.evaluate((el: HTMLKolSingleSelectElement) => el._ariaDetails)).toBe('select-details');
			expect(await getAriaDetailsRefIds(host)).toEqual(['select-details']);
		});

		test('updates when prop changes', async ({ page }) => {
			await page.setContent(`
				<kol-single-select _label="Select option" _aria-details="details-1" _options='${JSON.stringify(OPTIONS)}'></kol-single-select>
				<div id="details-1">Details 1</div>
				<div id="details-2">Details 2</div>
			`);
			await page.waitForChanges();

			const host = page.locator(COMPONENT_NAME);
			expect(await host.evaluate((el: HTMLKolSingleSelectElement) => el._ariaDetails)).toBe('details-1');

			await host.evaluate((el: HTMLKolSingleSelectElement) => {
				el._ariaDetails = 'details-2';
			});
			await page.waitForChanges();

			expect(await host.evaluate((el: HTMLKolSingleSelectElement) => el._ariaDetails)).toBe('details-2');
			expect(await getAriaDetailsRefIds(host)).toEqual(['details-2']);
		});

		test('releases the references when the prop empties', async ({ page }) => {
			await page.setContent(`
				<div id="select-details">Choose one of these options carefully</div>
				<kol-single-select _label="Select option" _aria-details="select-details" _options='${JSON.stringify(OPTIONS)}'></kol-single-select>
			`);
			await page.waitForChanges();
			const host = page.locator(COMPONENT_NAME);
			expect(await getAriaDetailsRefIds(host)).toEqual(['select-details']);

			await host.evaluate((el: HTMLKolSingleSelectElement) => {
				el._ariaDetails = '';
			});
			await page.waitForChanges();

			expect(await getAriaDetailsRefIds(host)).toBeNull();
			expect(await host.evaluate((el: HTMLKolSingleSelectElement) => el.shadowRoot?.querySelector('input')?.hasAttribute('aria-details'))).toBe(false);
		});

		test('handles missing ID gracefully', async ({ page }) => {
			await page.setContent(`
				<kol-single-select _label="Select option" _aria-details="non-existent-id" _options='${JSON.stringify(OPTIONS)}'></kol-single-select>
			`);
			await page.waitForChanges();

			const value = await page.locator(COMPONENT_NAME).evaluate((el: HTMLKolSingleSelectElement) => el._ariaDetails);
			expect(value).toBe('non-existent-id');
		});

		test('accepts multiple IDs (space-separated)', async ({ page }) => {
			await page.setContent(`
				<kol-single-select _label="Select option" _aria-details="id1 id2" _options='${JSON.stringify(OPTIONS)}'></kol-single-select>
				<div id="id1">Details 1</div>
				<div id="id2">Details 2</div>
			`);
			await page.waitForChanges();

			const value = await page.locator(COMPONENT_NAME).evaluate((el: HTMLKolSingleSelectElement) => el._ariaDetails);
			expect(value).toBe('id1 id2');
		});

		test('resolves a target that enters the tree after the first render', async ({ page }) => {
			await page.setContent(
				`<kol-single-select _label="Select option" _aria-details="late-details" _options='${JSON.stringify(OPTIONS)}'></kol-single-select>`,
			);
			await page.waitForChanges();
			const host = page.locator(COMPONENT_NAME);
			expect(await getAriaDetailsRefIds(host)).toBeNull();

			await page.locator('body').evaluate((body: HTMLBodyElement) => {
				const late = document.createElement('div');
				late.id = 'late-details';
				late.textContent = 'Late details';
				body.append(late);
			});
			// The references re-resolve on the next render of the field.
			await host.evaluate((el: HTMLKolSingleSelectElement) => {
				el._label = 'Select an option';
			});
			await page.waitForChanges();

			expect(await getAriaDetailsRefIds(host)).toEqual(['late-details']);
		});
	});

	testInputBehaviorContract<HTMLKolSingleSelectElement>({
		additionalProperties: OPTIONS_ATTRIBUTE,
		componentName: COMPONENT_NAME,
		fillAction: async (input, page) => {
			await input.click();
			await page.getByRole('listbox').getByText(TEST_LABEL).click({ force: true });
		},
		inputSelector: '.kol-single-select__input',
		pinned: {
			edit: [
				kolEvent('focus'),
				callback('focus'),
				nativeEvent('focus'),
				kolEvent('click'),
				callback('click'),
				nativeEvent('click'),
				kolEvent('input', TEST_VALUE),
				callback('input', TEST_VALUE),
				nativeEvent('click'),
				kolEvent('blur'),
				callback('blur'),
				nativeEvent('blur'),
				kolEvent('change', TEST_VALUE),
				callback('change', TEST_VALUE),
			],
			click: [kolEvent('focus'), callback('focus'), nativeEvent('focus'), kolEvent('click'), callback('click'), nativeEvent('click')],
			keydown: [kolEvent('focus'), callback('focus'), nativeEvent('focus'), kolEvent('keydown'), callback('keydown'), nativeEvent('keydown')],
			touchedAfterBlur: true,
			initialValue: null,
			formData: [],
			experimentalFormData: [['field', TEST_VALUE]],
			syncedValue: TEST_VALUE,
		},
	});

	test.describe('Keyboard and mouse', () => {
		test.beforeEach(async ({ page }) => {
			await setContentWithRetry(
				page,
				`<form><kol-single-select _label="Input" _options='${JSON.stringify(KEYBOARD_OPTIONS)}'></kol-single-select><button id="after" type="button">After</button></form>`,
			);
			await recordEvents(page);
			await page.locator('.kol-single-select__input').focus();
			await page.waitForChanges();
		});

		test('moves through the enabled options with the arrow keys, Home, End, PageUp and PageDown', async ({ page }) => {
			// The first ArrowDown opens the picker; the navigation starts in the search field.
			await page.keyboard.press('ArrowDown');
			await page.waitForChanges();
			expect(await getActiveOptionText(page)).toBe('input');
			const steps: [string, string | null][] = [
				['ArrowDown', 'Alpha'],
				['ArrowDown', 'Gamma'],
				['End', 'Epsilon'],
				['ArrowDown', 'Alpha'],
				['Home', 'Alpha'],
				['PageDown', 'Alpha'],
				['PageUp', 'Epsilon'],
				['ArrowUp', 'Delta'],
			];
			for (const [key, active] of steps) {
				await page.keyboard.press(key);
				await page.waitForChanges();
				expect([key, await getActiveOptionText(page)]).toEqual([key, active]);
			}
			expect(await isOpen(page)).toBe(true);
		});

		test('returns the active option to the filter field with ArrowLeft and when reopening the picker', async ({ page }) => {
			const steps: [string, string | null][] = [
				['ArrowDown', 'input'],
				['ArrowDown', 'Alpha'],
				['ArrowLeft', 'input'],
				['ArrowDown', 'Alpha'],
				['Escape', 'input'],
				['ArrowDown', 'input'],
			];
			for (const [key, active] of steps) {
				await page.keyboard.press(key);
				await page.waitForChanges();
				expect([key, await getActiveOptionText(page)]).toEqual([key, active]);
			}
			expect(await getFocused(page)).toBe('input');
		});

		test('filters to the options containing a typed character', async ({ page }) => {
			await page.keyboard.press('ArrowDown');
			await page.locator('.kol-single-select__search-input').press('e');
			await page.waitForChanges();
			expect(await getOptionTexts(page)).toEqual(['Beta', 'Delta', 'Epsilon']);
		});

		test('selects with search field and Enter without submitting the form, and reopens with Enter', async ({ page }) => {
			const component = page.locator(COMPONENT_NAME);
			// ArrowUp öffnet den Picker mit Fokus im Suchfeld; der zweite ArrowUp aktiviert die letzte Option
			await page.keyboard.press('ArrowUp');
			await page.waitForChanges();
			await page.keyboard.press('ArrowUp');
			await page.waitForChanges();
			expect(await isOpen(page)).toBe(true);
			expect(await getActiveOptionText(page)).toBe('Epsilon');

			await page.keyboard.press('Enter');
			await page.waitForChanges();
			expect(await readEvents(page)).toEqual([['input', 'e']]);
			expect(await page.locator('.kol-single-select__input').textContent()).toBe('Epsilon');
			expect([await isOpen(page), await getFocused(page)]).toEqual([false, 'trigger']);

			await page.keyboard.press('ArrowDown');
			await page.waitForChanges();
			await page.keyboard.press('ArrowDown');
			await page.waitForChanges();
			await page.keyboard.press('Enter');
			await page.waitForChanges();
			expect(await readEvents(page)).toEqual([['input', 'a']]);
			expect([await isOpen(page), await getFocused(page)]).toEqual([false, 'trigger']);
			expect(await component.evaluate((element: HTMLKolSingleSelectElement) => element._value)).toBe('a');

			await page.keyboard.press('Enter');
			await page.waitForChanges();
			// The opening focuses the search field again.
			expect([await isOpen(page), await getFocused(page)]).toEqual([true, 'input']);
			expect(await readEvents(page)).toEqual([]);

			// The change is reported once, with the final value, when the focus leaves the field.
			await page.locator('#after').focus();
			await page.waitForChanges();
			expect(await readEvents(page)).toEqual([['change', 'a']]);
		});

		test('filters on typing without changing the value', async ({ page }) => {
			const component = page.locator(COMPONENT_NAME);
			await component.evaluate((element: HTMLKolSingleSelectElement) => {
				element._value = 'a';
			});
			await page.waitForChanges();
			await page.locator('.kol-single-select__input').click();
			await page.locator('.kol-single-select__search-input').fill('gam');
			await page.waitForChanges();
			expect([await isOpen(page), await getOptionTexts(page)]).toEqual([true, ['Gamma']]);
			expect(await component.evaluate((element: HTMLKolSingleSelectElement) => element._value)).toBe('a');
			expect(await readEvents(page)).toEqual([]);
		});

		test('does not select the option whose label matches the typed text', async ({ page }) => {
			await page.locator('.kol-single-select__input').click();
			await page.locator('.kol-single-select__search-input').fill('gamma');
			await page.locator('#after').focus();
			await page.waitForChanges();
			expect(await page.locator(COMPONENT_NAME).evaluate((element: HTMLKolSingleSelectElement) => element._value)).toBeNull();
			expect(await readEvents(page)).toEqual([]);
			expect(await page.locator('.kol-single-select__input').textContent()).toBe('');
		});

		test('shows the selected label again when the focus leaves without a matching label', async ({ page }) => {
			const component = page.locator(COMPONENT_NAME);
			await component.evaluate((element: HTMLKolSingleSelectElement) => {
				element._value = 'a';
			});
			await page.waitForChanges();
			await page.locator('.kol-single-select__input').click();
			await page.locator('.kol-single-select__search-input').fill('gam');
			await page.locator('#after').focus();
			await page.waitForChanges();
			expect(await component.evaluate((element: HTMLKolSingleSelectElement) => element._value)).toBe('a');
			// The typed text was only a filter; the input shows the selected value again.
			expect(await page.locator('.kol-single-select__input').textContent()).toBe('Alpha');
			expect(await readEvents(page)).toEqual([]);
		});

		test('empties the input on leave when nothing is selected', async ({ page }) => {
			const component = page.locator(COMPONENT_NAME);
			await page.locator('.kol-single-select__input').click();
			await page.locator('.kol-single-select__search-input').fill('xyz');
			await page.locator('#after').focus();
			await page.waitForChanges();
			expect(await page.locator('.kol-single-select__input').textContent()).toBe('');
			expect(await component.evaluate((element: HTMLKolSingleSelectElement) => element._value)).toBeNull();
			expect(await readEvents(page)).toEqual([]);
		});

		test('removes the selection and clears the input text when the clear button is clicked', async ({ page }) => {
			const component = page.locator(COMPONENT_NAME);
			const clearButton = page.locator('.kol-single-select__delete button');
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('Enter');
			await page.waitForChanges();
			await readEvents(page);
			// The label of the selected option is text as well, so the clear button is visible.
			await expect(clearButton).toHaveCount(1);

			await clearButton.click();
			await page.waitForChanges();
			expect(await readEvents(page)).toEqual([['input', null]]);
			expect(await component.evaluate((element: HTMLKolSingleSelectElement) => element._value)).toBeNull();
			expect(await page.locator('.kol-single-select__input').textContent()).toBe('');
			expect([await isOpen(page), await getFocused(page)]).toEqual([true, 'input']);
			await expect(clearButton).toHaveCount(0);

			// Der Abschluss des Vorgangs meldet das ausstehende change beim Verlassen
			await page.locator('#after').focus();
			await page.waitForChanges();
			expect(await readEvents(page)).toEqual([['change', null]]);
		});

		test('clears the typed text without a selection when the search clear button is clicked', async ({ page }) => {
			const component = page.locator(COMPONENT_NAME);
			const searchClear = page.locator('.kol-single-select__search-clear button');
			await page.locator('.kol-single-select__input').click();
			await page.locator('.kol-single-select__search-input').fill('gam');
			await page.waitForChanges();
			await expect(searchClear).toHaveCount(1);
			// The delete key empties the filter, so the button stays out of the tab order.
			await expect(searchClear).toHaveAttribute('tabindex', '-1');
			await searchClear.click();
			await page.waitForChanges();
			expect(await readEvents(page)).toEqual([]);
			expect(await component.evaluate((element: HTMLKolSingleSelectElement) => element._value)).toBeNull();
			expect(await page.locator('.kol-single-select__search-input').inputValue()).toBe('');
			expect(await isOpen(page)).toBe(true);
		});

		for (const key of ['Enter', 'Space']) {
			test(`removes the selection and opens the listbox with ${key} on the focused clear button`, async ({ page }) => {
				const component = page.locator(COMPONENT_NAME);
				await page.keyboard.press('ArrowDown');
				await page.keyboard.press('ArrowDown');
				await page.keyboard.press('Enter');
				await page.waitForChanges();
				await readEvents(page);

				await page.keyboard.press('Tab');
				await page.waitForChanges();
				expect(await getFocused(page)).toBe('button');

				await page.keyboard.press(key);
				await page.waitForChanges();
				expect(await readEvents(page)).toEqual([['input', null]]);
				expect(await component.evaluate((element: HTMLKolSingleSelectElement) => element._value)).toBeNull();
				expect(await page.locator('.kol-single-select__input').textContent()).toBe('');
				expect([await isOpen(page), await getFocused(page)]).toEqual([true, 'input']);
			});
		}

		test('hides the clear button while the picker is open and removes the selection with the delete key', async ({ page }) => {
			const component = page.locator(COMPONENT_NAME);
			const clearButton = page.locator('.kol-single-select__delete button');
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('Enter');
			await page.waitForChanges();
			await readEvents(page);

			// While the picker is open the delete button of the trigger is hidden; the delete key removes
			// the selection instead.
			await page.keyboard.press('ArrowDown');
			await page.waitForChanges();
			await expect(clearButton).toHaveCount(0);

			await page.keyboard.press('Delete');
			await page.waitForChanges();
			expect(await readEvents(page)).toEqual([['input', null]]);
			expect(await component.evaluate((element: HTMLKolSingleSelectElement) => element._value)).toBeNull();
			expect([await isOpen(page), await getFocused(page)]).toEqual([true, 'input']);

			await page.locator('#after').focus();
			await page.waitForChanges();
			expect(await readEvents(page)).toEqual([['change', null]]);
		});

		test('closes the picker on Tab and Shift+Tab and puts the focus on the trigger', async ({ page }) => {
			await page.keyboard.press('ArrowDown');
			await page.waitForChanges();
			expect(await getFocused(page)).toBe('input');

			await page.keyboard.press('Tab');
			await page.waitForChanges();
			expect(await isOpen(page)).toBe(false);
			expect(await getFocused(page)).toBe('trigger');

			await page.keyboard.press('ArrowDown');
			await page.waitForChanges();
			await page.locator('.kol-single-select__search-input').press('Shift+Tab');
			await page.waitForChanges();
			expect(await isOpen(page)).toBe(false);
			expect(await getFocused(page)).toBe('trigger');
		});

		test('names the selected value for assistive technology and drops it without a selection', async ({ page }) => {
			const trigger = page.locator('.kol-single-select__input');
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('Enter');
			await page.waitForChanges();
			expect(await trigger.getAttribute('aria-describedby')).toContain('single-select-value');

			await page.locator('.kol-single-select__delete button').click();
			await page.waitForChanges();
			expect((await trigger.getAttribute('aria-describedby')) ?? '').not.toContain('single-select-value');
		});

		test('opens and closes the picker with Alt+Down while keeping the focus on the trigger', async ({ page }) => {
			await page.keyboard.press('Alt+ArrowDown');
			await page.waitForChanges();
			expect(await isOpen(page)).toBe(true);
			expect(await getFocused(page)).toBe('trigger');

			await page.keyboard.press('Alt+ArrowDown');
			await page.waitForChanges();
			expect(await isOpen(page)).toBe(false);
			expect(await getFocused(page)).toBe('trigger');

			// The arrow keys pull the keyboard focus into the filter field when needed.
			await page.keyboard.press('Alt+ArrowDown');
			await page.waitForChanges();
			await page.keyboard.press('ArrowDown');
			await page.waitForChanges();
			expect(await getFocused(page)).toBe('input');
		});

		test('closes the picker with a toggle click while the focus is in the search field', async ({ page }) => {
			await page.keyboard.press('ArrowDown');
			await page.waitForChanges();
			expect(await getFocused(page)).toBe('input');

			await page.locator('.kol-custom-suggestions-toggle').click();
			await page.waitForChanges();
			expect(await isOpen(page)).toBe(false);
			expect(await getFocused(page)).toBe('trigger');
		});

		test('closes the picker on Tab while the listbox is open and shows all options when reopened', async ({ page }) => {
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('ArrowDown');
			await page.keyboard.press('Enter');
			await page.waitForChanges();
			await readEvents(page);

			// Tippen, ohne dass der Text ein Label matcht
			await page.locator('.kol-single-select__input').click();
			await page.locator('.kol-single-select__search-input').type('d');
			await page.waitForChanges();
			await page.keyboard.press('Tab');
			await page.waitForChanges();
			expect(await isOpen(page)).toBe(false);
			// The focus stays on the trigger: the pending change is not reported yet.
			expect(await getFocused(page)).toBe('trigger');
			expect(await readEvents(page)).toEqual([]);

			// The real leave reports the pending change.
			await page.locator('#after').focus();
			await page.waitForChanges();
			expect(await readEvents(page)).toEqual([['change', 'a']]);

			// Das Feld wieder öffnen: die Liste zeigt alle Optionen wieder an
			await page.locator('.kol-single-select__input').click();
			await page.keyboard.press('ArrowDown');
			await page.waitForChanges();
			expect(await isOpen(page)).toBe(true);
			expect(await getOptionTexts(page)).toEqual(['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon']);
			expect(await readEvents(page)).toEqual([]);
		});
	});

	test.describe('Keyboard navigation with disabled options at both ends', () => {
		const EDGE_OPTIONS = [
			{ label: 'One', value: '1', disabled: true },
			{ label: 'Two', value: '2', disabled: true },
			{ label: 'Three', value: '3' },
			{ label: 'Four', value: '4' },
			{ label: 'Five', value: '5' },
			{ label: 'Six', value: '6' },
			{ label: 'Seven', value: '7', disabled: true },
			{ label: 'Eight', value: '8', disabled: true },
			{ label: 'Nine', value: '9', disabled: true },
		];
		test.beforeEach(async ({ page }) => {
			await setContentWithRetry(
				page,
				`<form><kol-single-select _label="Input" _options='${JSON.stringify(EDGE_OPTIONS)}'></kol-single-select><button id="after" type="button">After</button></form>`,
			);
			await page.locator('.kol-single-select__input').focus();
			await page.waitForChanges();
		});

		test('wraps over the disabled options to the enabled options at the opposite end', async ({ page }) => {
			// The first ArrowUp opens the picker; the second moves from the search field past the
			// disabled end of the list to its last enabled option.
			await page.keyboard.press('ArrowUp');
			await page.waitForChanges();
			await page.keyboard.press('ArrowUp');
			await page.waitForChanges();
			expect(await getActiveOptionText(page)).toBe('Six');

			const steps: [string, string][] = [
				['ArrowDown', 'Three'], // ArrowDown from the last enabled option wraps to the first
				['ArrowUp', 'Six'], // ArrowUp from the first wraps to the last — both skip the disabled ends
				['ArrowDown', 'Three'],
				['ArrowDown', 'Four'], // plain step inside the enabled run
				['ArrowUp', 'Three'], // an enabled predecessor is a plain upward step
				['ArrowUp', 'Six'], // and from the first enabled option it wraps to the last again
			];
			for (const [key, active] of steps) {
				await page.keyboard.press(key);
				await page.waitForChanges();
				expect([key, await getActiveOptionText(page)]).toEqual([key, active]);
			}
		});

		test('opens the picker with ArrowDown on the first enabled option', async ({ page }) => {
			await page.keyboard.press('ArrowDown');
			await page.waitForChanges();
			await page.keyboard.press('ArrowDown');
			await page.waitForChanges();
			expect(await getActiveOptionText(page)).toBe('Three');
		});
	});
});

test.describe('reopen after clear and unmatched filter', () => {
	test('shows all options when reopening after clear, type and leave', async ({ page }) => {
		await setContentWithRetry(
			page,
			`<kol-single-select _label="Input" _options='${JSON.stringify(OPTIONS)}'></kol-single-select><button id="after" type="button">After</button>`,
		);
		const input = page.locator('.kol-single-select__input');
		const clearButton = page.locator('.kol-single-select__delete button');
		const getOptionCount = () =>
			page.evaluate(() => document.querySelector('kol-single-select')?.shadowRoot?.querySelectorAll('.kol-custom-suggestions-options-group li').length);

		await input.click();
		await page.getByRole('listbox').getByText('East').click({ force: true });
		await expect(input).toHaveText('East');

		await clearButton.click({ force: true });
		await expect(input).toHaveText('');

		await page.locator('.kol-single-select__search-input').type('d');
		expect(await getOptionCount()).toBe(0);

		await page.keyboard.press('Tab');
		await expect(await isOpen(page)).toBe(false);

		await input.click();
		await page.keyboard.press('ArrowDown');
		expect(await isOpen(page)).toBe(true);
		expect(await getOptionCount()).toBe(OPTIONS.length);
		expect(await page.locator('kol-single-select').evaluate((e: HTMLKolSingleSelectElement) => e._value)).toBeNull();
	});
});
