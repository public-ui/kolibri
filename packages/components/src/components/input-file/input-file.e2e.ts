import { expect, type Page } from '@playwright/test';
import { type E2EPage, test } from '@stencil/playwright';
import { Buffer } from 'buffer';

import { testGetValidity } from '../../e2e/get-validity';
import {
	callback,
	EXPERIMENTAL_MODE_HEAD,
	insertAfterStartup,
	kolEvent,
	nativeEvent,
	readFormData,
	registerWithReflectInputValues,
	testInputBehaviorContract,
} from '../../e2e/input-behavior-contract';
import { testInputMessage } from '../../e2e/input-msg';
import type { FillAction } from '../../e2e/utils/FillAction';
import { setContentWithRetry } from '../../e2e/utils/setContentWithRetry';
import { translate } from '../../i18n';
import { Callback } from '../../schema/enums';

const COMPONENT_NAME = 'kol-input-file';
const fillAction: FillAction = async (page) => {
	await page.locator('input').setInputFiles({
		name: 'file.txt',
		mimeType: 'text/plain',
		buffer: Buffer.from('this is test', 'utf8'),
	});
};

test.describe(COMPONENT_NAME, () => {
	testInputMessage<HTMLKolInputFileElement>(COMPONENT_NAME);
	testGetValidity<HTMLKolInputFileElement>(COMPONENT_NAME);

	test.describe('Callbacks and Events', () => {
		test('should call onFocus callback and emit focus event when input receives focus', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('input');

			await component.evaluate((element: HTMLKolInputFileElement) => {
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
			const input = page.locator('input');
			const nextButton = page.locator('#next');

			await component.evaluate((element: HTMLKolInputFileElement) => {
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
			const input = page.locator('input');

			await component.evaluate((element: HTMLKolInputFileElement) => {
				element._on = { onClick: () => ((window as unknown as Record<string, unknown>).clickCallback = true) };
				element.addEventListener('click', () => ((window as unknown as Record<string, unknown>).clickEvent = true));
			});

			// Use a synthetic click to avoid opening the native file dialog, which would block the test.
			await input.dispatchEvent('click');
			await page.waitForChanges();

			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).clickCallback)).toBe(true);
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).clickEvent)).toBe(true);
		});
	});

	test.describe('File selection callbacks', () => {
		[Callback.onInput, Callback.onChange].forEach((callbackName) => {
			test(`should call ${callbackName} callback when internal input receives file selection`, async ({ page }) => {
				await setContentWithRetry(page, `<kol-input-file _label="Input"></kol-input-file>`);
				const component = page.locator(COMPONENT_NAME);

				const fileList = component.evaluate((element: HTMLKolInputFileElement, callbackName) => {
					return new Promise<FileList>((resolve) => {
						element._on = {
							[callbackName]: (_event: Event, value: FileList) => {
								resolve(value);
							},
						};
					});
				}, callbackName);
				await page.waitForChanges();

				await fillAction(page);
				await page.waitForChanges();

				expect(Object.keys(await fileList)).toHaveLength(1); // no great way to test this, because Playwright has no FileList implementation.
			});
		});
	});

	test.describe('File selection DOM events', () => {
		['input', 'change'].forEach((eventName) => {
			test(`should emit ${eventName} when internal input receives file selection`, async ({ page }) => {
				await setContentWithRetry(page, `<kol-input-file _label="Input"></kol-input-file>`);
				const component = page.locator(COMPONENT_NAME);

				const fileList = component.evaluate((element: HTMLKolInputFileElement, eventName) => {
					return new Promise<FileList>((resolve) => {
						element.addEventListener(eventName, (event: Event) => {
							resolve((event as CustomEvent).detail as FileList);
						});
					});
				}, eventName);
				await page.waitForChanges();

				await fillAction(page);
				await page.waitForChanges();

				expect(Object.keys(await fileList)).toHaveLength(1); // no great way to test this, because Playwright has no FileList implementation.
			});
		});
	});

	test.describe('Keyboard', () => {
		test('has the file input as its only tab stop', async ({ page }) => {
			await page.setContent('<button id="before">before</button><kol-input-file _label="File"></kol-input-file><button id="after">after</button>');
			await page.waitForChanges();
			await page.locator('#before').focus();

			await page.keyboard.press('Tab');
			await expect(page.locator('kol-input-file input[type="file"]')).toBeFocused();

			await page.keyboard.press('Tab');
			await expect(page.locator('#after')).toBeFocused();
		});

		test('hides the browse button from assistive technology', async ({ page }) => {
			await page.setContent('<kol-input-file _label="File"></kol-input-file>');
			await page.waitForChanges();

			await expect(page.locator('kol-input-file .kol-input-container__button')).toHaveAttribute('aria-hidden', 'true');
			await expect(page.locator('kol-input-file .kol-input-container__button button')).toHaveAttribute('tabindex', '-1');
		});
	});

	test.describe('reset()', () => {
		test('should clear the selected files and filename text', async ({ page }) => {
			await setContentWithRetry(page, `<kol-input-file _label="Input"></kol-input-file>`);

			await fillAction(page);
			await page.waitForChanges();

			const component = page.locator(COMPONENT_NAME);
			const filledFileList = await component.evaluate((element: HTMLKolInputFileElement) => element.getValue());
			expect(filledFileList).not.toEqual({});

			await component.evaluate((element: HTMLKolInputFileElement) => element.reset());
			await page.waitForChanges();

			const fileList = await component.evaluate((element: HTMLKolInputFileElement) => element.getValue());
			expect(fileList).toEqual({});
			await expect(page.locator('input')).toHaveValue('');
			await expect(page.locator('.kol-input-container__filename')).toHaveText(translate('kol-filename-text'));
		});
	});

	test.describe('File selection state', () => {
		test('joins the names of multiple files and returns all of them', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Input" _multiple></${COMPONENT_NAME}>`);

			await page.locator('input').setInputFiles([
				{ name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('a', 'utf8') },
				{ name: 'b.txt', mimeType: 'text/plain', buffer: Buffer.from('b', 'utf8') },
			]);
			await page.waitForChanges();

			await expect(page.locator('.kol-input-container__filename')).toHaveText('a.txt, b.txt');
			const count = await page.locator(COMPONENT_NAME).evaluate(async (element: HTMLKolInputFileElement) => (await element.getValue())?.length);
			expect(count).toBe(2);
		});

		test('marks the filename while a file is selected', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}>`);
			const filename = page.locator('.kol-input-container__filename');
			await expect(filename).not.toHaveClass(/kol-input-container__filename--has-file/);

			await fillAction(page);
			await page.waitForChanges();
			await expect(filename).toHaveClass(/kol-input-container__filename--has-file/);

			await page.locator(COMPONENT_NAME).evaluate((element: HTMLKolInputFileElement) => element.reset());
			await page.waitForChanges();
			await expect(filename).not.toHaveClass(/kol-input-container__filename--has-file/);
		});

		test('submits the selected file in a native form with reflectInputValues in experimental mode', async ({ page }) => {
			await setContentWithRetry(page, `${EXPERIMENTAL_MODE_HEAD}<body><form></form></body>`);
			await registerWithReflectInputValues(page);
			await insertAfterStartup(page, `<${COMPONENT_NAME} _label="Input" _name="field"></${COMPONENT_NAME}>`, 'form');

			await page
				.locator(`input.kol-input[type="file"]`)
				.setInputFiles({ name: 'file.txt', mimeType: 'text/plain', buffer: Buffer.from('this is test', 'utf8') });
			await page.waitForChanges();

			expect(await readFormData(page)).toEqual([['field', 'file.txt']]);
		});

		test('clears the selection, the filename and the form value with reset() in a native form', async ({ page }) => {
			await setContentWithRetry(page, `${EXPERIMENTAL_MODE_HEAD}<body><form></form></body>`);
			await registerWithReflectInputValues(page);
			await insertAfterStartup(page, `<${COMPONENT_NAME} _label="Input" _name="field"></${COMPONENT_NAME}>`, 'form');

			await page
				.locator(`input.kol-input[type="file"]`)
				.setInputFiles({ name: 'file.txt', mimeType: 'text/plain', buffer: Buffer.from('this is test', 'utf8') });
			await page.waitForChanges();

			await page.locator(COMPONENT_NAME).evaluate((element: HTMLKolInputFileElement) => element.reset());
			await page.waitForChanges();

			await expect(page.locator('.kol-input-container__filename')).toHaveText(translate('kol-filename-text'));
			await expect(page.locator(`input.kol-input[type="file"]`)).toHaveValue('');
			expect(await readFormData(page)).toEqual([['field', '']]);
		});
	});

	test.describe('drag and drop', () => {
		const dropFile = async (page: Page & E2EPage): Promise<void> => {
			const dataTransfer = await page.evaluateHandle(() => {
				const transfer = new DataTransfer();
				transfer.items.add(new File(['content'], 'dropped.txt', { type: 'text/plain' }));
				return transfer;
			});
			await page.locator('.kol-input-container').dispatchEvent('drop', { dataTransfer });
			await page.waitForChanges();
		};

		test('accepts a dropped file when enabled', async ({ page }) => {
			await page.setContent('<kol-input-file _label="File"></kol-input-file>');

			await dropFile(page);

			await expect(page.locator('.kol-input-container__filename')).toHaveText('dropped.txt');
		});

		/* A drop sets the filename but not the `--has-file` modifier, and emits `change` before `input` — unlike a
		   selection in the native dialog (#10865). The tests pin that state. */
		test('shows the name of a dropped file without marking it as selected', async ({ page }) => {
			await page.setContent('<kol-input-file _label="File"></kol-input-file>');

			await dropFile(page);

			const filename = page.locator('.kol-input-container__filename');
			await expect(filename).toHaveText('dropped.txt');
			await expect(filename).not.toHaveClass(/kol-input-container__filename--has-file/);
		});

		test('emits change before input for a dropped file', async ({ page }) => {
			await page.setContent('<kol-input-file _label="File"></kol-input-file>');
			await page.locator(COMPONENT_NAME).evaluate((element: HTMLKolInputFileElement) => {
				const log: string[] = [];
				(window as unknown as Record<string, unknown>).dropEvents = log;
				['change', 'input'].forEach((type) => element.addEventListener(type, () => log.push(type)));
			});

			await dropFile(page);

			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).dropEvents)).toEqual(['change', 'input']);
		});

		test('submits a dropped file in a native form with reflectInputValues in experimental mode', async ({ page }) => {
			await setContentWithRetry(page, `${EXPERIMENTAL_MODE_HEAD}<body><form></form></body>`);
			await registerWithReflectInputValues(page);
			await insertAfterStartup(page, `<${COMPONENT_NAME} _label="File" _name="field"></${COMPONENT_NAME}>`, 'form');

			await dropFile(page);

			expect(await readFormData(page)).toEqual([['field', 'dropped.txt']]);
		});

		test('ignores a dropped file when disabled', async ({ page }) => {
			await page.setContent('<kol-input-file _label="File" _disabled></kol-input-file>');
			const filenameBefore = await page.locator('.kol-input-container__filename').textContent();

			await dropFile(page);

			/* The drag listeners sit on the container, not on the `<input disabled>`, so the native
			   disabled state does not stop them on its own. */
			await expect(page.locator('.kol-input-container__filename')).toHaveText(filenameBefore ?? '');
		});

		test('does not mark a disabled container as a drop target on dragover', async ({ page }) => {
			await page.setContent('<kol-input-file _label="File" _disabled></kol-input-file>');

			await page.locator('.kol-input-container').dispatchEvent('dragover');
			await page.waitForChanges();

			await expect(page.locator('.kol-input-container')).not.toHaveClass(/kol-input-container--is-dragover/);
		});
	});

	testInputBehaviorContract<HTMLKolInputFileElement>({
		componentName: COMPONENT_NAME,
		fillAction: async (input) => {
			await input.setInputFiles({ name: 'file.txt', mimeType: 'text/plain', buffer: Buffer.from('this is test', 'utf8') });
		},
		inputSelector: 'input.kol-input[type="file"]',
		pinned: {
			edit: [
				kolEvent('focus'),
				callback('focus'),
				nativeEvent('focus'),
				kolEvent('input', ['file.txt']),
				callback('input', ['file.txt']),
				kolEvent('change', ['file.txt']),
				callback('change', ['file.txt']),
				kolEvent('blur'),
				callback('blur'),
				nativeEvent('blur'),
			],
			click: [kolEvent('focus'), callback('focus'), nativeEvent('focus'), kolEvent('click'), callback('click'), nativeEvent('click')],
			keydown: [kolEvent('focus'), callback('focus'), nativeEvent('focus'), kolEvent('keydown'), callback('keydown'), nativeEvent('keydown')],
			touchedAfterBlur: true,
			initialValue: undefined,
			formData: [],
			experimentalFormData: [['field', 'file.txt']],
			syncedValue: '',
		},
	});
});
