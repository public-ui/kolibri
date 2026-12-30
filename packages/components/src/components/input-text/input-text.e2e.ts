import { expect } from '@playwright/test';
import { test } from '@stencil/playwright';

import { testInputCharacterLimit, testInputValueReflection } from '../../e2e';
import { getAriaDetailsRefIds } from '../../e2e/aria-details';
import { testGetValidity } from '../../e2e/get-validity';
import { callback, kolEvent, nativeEvent, testInputBehaviorContract } from '../../e2e/input-behavior-contract';
import { testInputMessage } from '../../e2e/input-msg';

const COMPONENT_NAME = 'kol-input-text';
const TEST_VALUE = 'Hello World';

test.describe('kol-input-text', () => {
	test.describe('smart-button', () => {
		test('should have smart-button', async ({ page }) => {
			const smartButton = JSON.stringify({
				_icons: 'codicon-info',
				_label: 'Smart-Button',
			});

			await page.setContent(`<kol-input-text _label="With Smart Button" _type="text" _smart-button='${smartButton}'></kol-input-text>`);
			const kolButton = page.locator('.kol-input-container__smart-button');
			await expect(kolButton).toHaveCount(1);

			await page.locator('kol-input-text').evaluate((element: HTMLKolInputTextElement) => {
				element._smartButton = {
					_icons: 'codicon-info',
					_label: 'Smart-Button',
					_on: {
						onClick: () => {
							(window as unknown as { smartButtonClicked: boolean }).smartButtonClicked = true;
						},
					},
				};
			});
			await kolButton.locator('button').click();
			expect(await page.evaluate(() => (window as unknown as { smartButtonClicked?: boolean }).smartButtonClicked)).toBe(true);
		});
	});

	test.describe('info popover', () => {
		test('opens and closes the info popover of the label', async ({ page }) => {
			await page.setContent(`<kol-input-text _label="With info popover"></kol-input-text>`);
			await page.locator('kol-input-text').evaluate((element: HTMLKolInputTextElement) => {
				element._infoPopover = { _label: 'Info', _content: 'Ich bin ein Hinweis.', _icons: 'kolicon-alert-info' };
			});
			const toggle = page.locator('kol-input-text .kol-popover-button button');
			const popover = page.locator('kol-input-text .kol-popover-button__popover');

			await expect(toggle).toHaveAttribute('aria-expanded', 'false');
			await toggle.click();
			await expect(popover).toContainText('Ich bin ein Hinweis.');
			await expect(toggle).toHaveAttribute('aria-expanded', 'true');
			expect(await popover.evaluate((element) => element.matches(':popover-open'))).toBe(true);

			await toggle.click();
			await expect(toggle).toHaveAttribute('aria-expanded', 'false');
			expect(await popover.evaluate((element) => element.matches(':popover-open'))).toBe(false);
		});
	});

	testInputValueReflection<HTMLKolInputTextElement>({
		componentName: COMPONENT_NAME,
		testValue: TEST_VALUE,
	});

	test.describe('Callbacks and Events', () => {
		test('should call onFocus callback when input receives focus', async ({ page }) => {
			await page.setContent(`<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('input');

			let focusCallbackFired = false;
			let focusEventFired = false;

			await component.evaluate((element: HTMLKolInputTextElement) => {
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

		test('should call onBlur callback when input loses focus', async ({ page }) => {
			await page.setContent(`<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}><button id="next">Next</button>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('input');
			const nextButton = page.locator('#next');

			let blurCallbackFired = false;
			let blurEventFired = false;

			await component.evaluate((element: HTMLKolInputTextElement) => {
				element._on = {
					onBlur: () => {
						(window as any).blurCallbackFired = true;
					},
				};
				element.addEventListener('blur', () => {
					(window as any).blurEventFired = true;
				});
			});

			await input.focus();
			await page.waitForChanges();
			await nextButton.focus();
			await page.waitForChanges();

			blurCallbackFired = await page.evaluate(() => (window as any).blurCallbackFired);
			blurEventFired = await page.evaluate(() => (window as any).blurEventFired);

			await expect(blurCallbackFired).toBe(true);
			await expect(blurEventFired).toBe(true);
		});

		test('should call onClick callback when input is clicked', async ({ page }) => {
			await page.setContent(`<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('input');

			let clickCallbackFired = false;
			let clickEventFired = false;

			await component.evaluate((element: HTMLKolInputTextElement) => {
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
			await page.setContent(`<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('input');

			let inputCallbackValue: unknown;
			let inputEventValue: unknown;

			await component.evaluate((element: HTMLKolInputTextElement) => {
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

		test('should call onChange callback when input is blurred after value change', async ({ page }) => {
			await page.setContent(`<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}><button id="next">Next</button>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('input');
			const nextButton = page.locator('#next');

			let changeCallbackValue: unknown;
			let changeEventValue: unknown;

			await component.evaluate((element: HTMLKolInputTextElement) => {
				element._on = {
					onChange: (_event: Event, value?: unknown) => {
						(window as any).changeCallbackValue = value;
					},
				};
				element.addEventListener('change', (event: Event) => {
					(window as any).changeEventValue = (event as CustomEvent).detail;
				});
			});

			await input.fill(TEST_VALUE);
			await page.waitForChanges();
			await nextButton.focus();
			await page.waitForChanges();

			changeCallbackValue = await page.evaluate(() => (window as any).changeCallbackValue);
			changeEventValue = await page.evaluate(() => (window as any).changeEventValue);

			await expect(changeCallbackValue).toBe(TEST_VALUE);
			await expect(changeEventValue).toBe(TEST_VALUE);
		});
	});

	testInputCharacterLimit(COMPONENT_NAME);
	testInputMessage<HTMLKolInputTextElement>(COMPONENT_NAME);
	testGetValidity<HTMLKolInputTextElement>(COMPONENT_NAME);

	test.describe('getValidity', () => {
		test('flags a value that does not match the pattern as patternMismatch', async ({ page }) => {
			await page.setContent(`<${COMPONENT_NAME} _label="Text input" _pattern="[0-9]{5}" _value="abc"></${COMPONENT_NAME}>`);
			await page.waitForChanges();

			const validity = await page.locator(COMPONENT_NAME).evaluate((element: HTMLKolInputTextElement) => element.getValidity());
			expect(validity?.patternMismatch).toBe(true);
			expect(validity?.valid).toBe(false);
		});
	});

	test.describe('click() method', () => {
		test('should dispatch click on inner input when click() method is called', async ({ page }) => {
			await page.setContent('<kol-input-text _label="Test Input" _type="text"></kol-input-text>');
			const kolInput = page.locator('kol-input-text');

			await page.waitForChanges();

			// Register click listener on the inner input before calling click() to avoid race conditions
			const clickPromise = kolInput.evaluate((el: HTMLKolInputTextElement) => {
				return new Promise<boolean>((resolve) => {
					const input = el.shadowRoot?.querySelector('input');
					if (input) {
						input.addEventListener('click', () => resolve(true), { once: true });
					} else {
						resolve(false);
					}
				});
			});

			// Execute click() method via component API
			await kolInput.evaluate((el: HTMLKolInputTextElement) => {
				interface ClickableElement {
					click?: () => void | Promise<void>;
				}
				const element = el as ClickableElement;
				if (typeof element.click === 'function') {
					return element.click();
				}
			});

			await expect(clickPromise).resolves.toBe(true);
		});

		test('should focus input when host is clicked directly', async ({ page }) => {
			await page.setContent('<kol-input-text _label="Test Input" _type="text"></kol-input-text>');
			const kolInput = page.locator('kol-input-text');

			const focusPromise = kolInput.evaluate((element) => {
				return new Promise<boolean>((resolve) => {
					const input = element.shadowRoot?.querySelector('input');
					if (input) {
						input.addEventListener('focus', () => {
							resolve(true);
						});
					} else {
						resolve(false);
					}
				});
			});
			await page.waitForChanges();

			await kolInput.click();
			await expect(focusPromise).resolves.toBe(true);
		});

		test.describe('_ariaDetails', () => {
			test('sets the element references on the native input', async ({ page }) => {
				await page.setContent(`
					<div id="email-details">We'll use this for account recovery</div>
					<kol-input-text _label="Email" _aria-details="email-details"></kol-input-text>
				`);
				await page.waitForChanges();

				const host = page.locator('kol-input-text');
				expect(await host.evaluate((el: HTMLKolInputTextElement) => el._ariaDetails)).toBe('email-details');
				expect(await getAriaDetailsRefIds(host)).toEqual(['email-details']);
			});

			test('updates the references when the prop changes', async ({ page }) => {
				await page.setContent(`
					<kol-input-text _label="Email" _aria-details="details-1"></kol-input-text>
					<div id="details-1">Details 1</div>
					<div id="details-2">Details 2</div>
				`);
				await page.waitForChanges();

				const host = page.locator('kol-input-text');
				await host.evaluate((el: HTMLKolInputTextElement) => {
					el._ariaDetails = 'details-2';
				});
				await page.waitForChanges();

				expect(await host.evaluate((el: HTMLKolInputTextElement) => el._ariaDetails)).toBe('details-2');
				expect(await getAriaDetailsRefIds(host)).toEqual(['details-2']);
			});

			test('releases the references when the prop empties', async ({ page }) => {
				await page.setContent(`
					<div id="email-details">We'll use this for account recovery</div>
					<kol-input-text _label="Email" _aria-details="email-details"></kol-input-text>
				`);
				await page.waitForChanges();
				const host = page.locator('kol-input-text');
				expect(await getAriaDetailsRefIds(host)).toEqual(['email-details']);

				await host.evaluate((el: HTMLKolInputTextElement) => {
					el._ariaDetails = '';
				});
				await page.waitForChanges();

				expect(await getAriaDetailsRefIds(host)).toBeNull();
				expect(await host.evaluate((el: HTMLKolInputTextElement) => el.shadowRoot?.querySelector('input')?.hasAttribute('aria-details'))).toBe(false);
			});

			test('handles missing ID gracefully', async ({ page }) => {
				await page.setContent(`
					<kol-input-text _label="Email" _aria-details="non-existent-id"></kol-input-text>
				`);
				await page.waitForChanges();

				const host = page.locator('kol-input-text');
				expect(await host.evaluate((el: HTMLKolInputTextElement) => el._ariaDetails)).toBe('non-existent-id');
				expect(await getAriaDetailsRefIds(host)).toBeNull();
			});

			test('accepts multiple IDs (space-separated)', async ({ page }) => {
				await page.setContent(`
					<kol-input-text _label="Email" _aria-details="id1 id2"></kol-input-text>
					<div id="id1">Details 1</div>
					<div id="id2">Details 2</div>
				`);
				await page.waitForChanges();

				const host = page.locator('kol-input-text');
				expect(await host.evaluate((el: HTMLKolInputTextElement) => el._ariaDetails)).toBe('id1 id2');
				expect(await getAriaDetailsRefIds(host)).toEqual(['id1', 'id2']);
			});

			test('resolves a target that enters the tree after the first render', async ({ page }) => {
				await page.setContent(`<kol-input-text _label="Email" _aria-details="late-details"></kol-input-text>`);
				await page.waitForChanges();
				const host = page.locator('kol-input-text');
				expect(await getAriaDetailsRefIds(host)).toBeNull();

				await page.locator('body').evaluate((body: HTMLBodyElement) => {
					const late = document.createElement('div');
					late.id = 'late-details';
					late.textContent = 'Late details';
					body.append(late);
				});
				// The references re-resolve on the next render of the field.
				await host.evaluate((el: HTMLKolInputTextElement) => {
					el._label = 'Email address';
				});
				await page.waitForChanges();

				expect(await getAriaDetailsRefIds(host)).toEqual(['late-details']);
			});
		});
	});

	testInputBehaviorContract<HTMLKolInputTextElement>({
		componentName: COMPONENT_NAME,
		fillAction: async (input) => {
			await input.fill(TEST_VALUE);
		},
		inputSelector: 'input.kol-input[type="text"]',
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

	test.describe('Tooltip with late _hideLabel', () => {
		const tooltip = '.kol-form-field__tooltip .kol-tooltip__floating';

		test('shows the label as tooltip after _hideLabel was set after the first render', async ({ page }) => {
			await page.setContent(`<kol-input-text _label="Name"></kol-input-text><button id="outside">Outside</button>`);
			const kolInput = page.locator('kol-input-text');
			await page.locator('input.kol-input').focus();
			await expect(page.locator(tooltip)).not.toBeVisible();
			await page.locator('#outside').focus();

			await kolInput.evaluate((el: HTMLKolInputTextElement) => {
				el._hideLabel = true;
			});
			await page.waitForChanges();

			await page.locator('input.kol-input').focus();
			await expect(page.locator(tooltip)).toBeVisible();
			await expect(page.locator(tooltip)).toContainText('Name');

			await page.locator('#outside').focus();
			await expect(page.locator(tooltip)).not.toBeVisible();
		});

		test('shows the label as tooltip after a later _hideLabel when the input is hovered', async ({ page }) => {
			await page.setContent(`<kol-input-text _label="Name"></kol-input-text><button id="outside">Outside</button>`);
			const kolInput = page.locator('kol-input-text');
			await page.locator('#outside').focus();

			await kolInput.evaluate((el: HTMLKolInputTextElement) => {
				el._hideLabel = true;
			});
			await page.waitForChanges();

			await page.locator('input.kol-input').hover();
			await expect(page.locator(tooltip)).toBeVisible();
			await expect(page.locator(tooltip)).toContainText('Name');

			await page.locator('#outside').hover();
			await expect(page.locator(tooltip)).not.toBeVisible();
		});
	});

	test.describe('Blur over the field button', () => {
		test('sends onBlur, touches the field and reports onFocus again when the focus leaves over the smart button', async ({ page }) => {
			await page.setContent(
				`<kol-input-text id="field" _label="Name" _smart-button='{"_label":"Search"}' _msg='{"_type":"error","_description":"Please check."}'></kol-input-text><button id="outside">Outside</button>`,
			);
			await page.locator('kol-input-text').evaluate((el: HTMLKolInputTextElement) => {
				const result: { onBlur: number; onFocus: number } = { onBlur: 0, onFocus: 0 };
				(window as unknown as Record<string, unknown>).focusResult = result;
				el._on = {
					onBlur: () => result.onBlur++,
					onFocus: () => result.onFocus++,
				};
			});
			const input = page.locator('input.kol-input');
			const outside = page.locator('#outside');

			await input.focus();
			await expect.poll(() => page.evaluate(() => (window as unknown as { focusResult: { onFocus: number } }).focusResult.onFocus)).toBe(1);

			// Tab into the smart button: still inside the field, no blur of the field.
			await page.keyboard.press('Tab');
			await expect(page.locator('kol-input-text').locator('button')).toBeFocused();
			await expect.poll(() => page.evaluate(() => (window as unknown as { focusResult: { onBlur: number } }).focusResult.onBlur)).toBe(0);

			// Tab out of the field over the smart button: blur of the field, the message becomes visible.
			await page.keyboard.press('Tab');
			await expect(outside).toBeFocused();
			await expect.poll(() => page.evaluate(() => (window as unknown as { focusResult: { onBlur: number } }).focusResult.onBlur)).toBe(1);
			await expect(page.locator('.kol-form-field__msg')).toBeVisible();
			await expect(page.locator('.kol-form-field__msg')).toContainText('Please check.');
			await expect(await page.locator('kol-input-text').evaluate((el: HTMLKolInputTextElement) => el._touched)).toBe(true);

			// Focusing the input again reports onFocus like after any other field blur.
			await input.focus();
			await expect.poll(() => page.evaluate(() => (window as unknown as { focusResult: { onFocus: number } }).focusResult.onFocus)).toBe(2);
		});
	});
});
