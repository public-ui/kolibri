import { expect } from '@playwright/test';
import { test } from '@stencil/playwright';

import { testInputCharacterLimit, testInputValueReflection } from '../../e2e';
import { testGetValidity } from '../../e2e/get-validity';
import { callback, kolEvent, nativeEvent, testInputBehaviorContract } from '../../e2e/input-behavior-contract';
import { testInputMessage } from '../../e2e/input-msg';
import { setContentWithRetry } from '../../e2e/utils/setContentWithRetry';

const COMPONENT_NAME = 'kol-textarea';
const TEST_VALUE = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';

test.describe(COMPONENT_NAME, () => {
	testInputValueReflection<HTMLKolTextareaElement>({
		componentName: COMPONENT_NAME,
		testValue: TEST_VALUE,
	});

	test.describe('Adjust height', () => {
		test('grows with the content and shrinks again, but not below the rows that were set', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Textarea" _adjust-height _rows="3"></${COMPONENT_NAME}>`);
			const textarea = page.locator('textarea');
			const readRows = () => textarea.evaluate((element: HTMLTextAreaElement) => element.rows);

			await textarea.fill('1\n2\n3\n4\n5\n6');
			await page.waitForChanges();
			expect(await readRows()).toBe(6);

			await textarea.fill('1\n2\n3\n4');
			await page.waitForChanges();
			expect(await readRows()).toBe(4);

			await textarea.fill('1');
			await page.waitForChanges();
			expect(await readRows()).toBe(3);
		});

		test('leaves no inline overflow behind after measuring the rows', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Textarea" _adjust-height _rows="3"></${COMPONENT_NAME}>`);
			const textarea = page.locator('textarea');

			await textarea.fill('1\n2\n3\n4');
			await page.waitForChanges();

			expect(await textarea.evaluate((element: HTMLTextAreaElement) => element.style.overflow)).toBe('');
		});
	});

	test.describe('Callbacks and Events', () => {
		test('should call onFocus callback and emit focus event when textarea receives focus', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('textarea');

			await component.evaluate((element: HTMLKolTextareaElement) => {
				element._on = { onFocus: () => ((window as unknown as Record<string, unknown>).focusCallback = true) };
				element.addEventListener('focus', () => ((window as unknown as Record<string, unknown>).focusEvent = true));
			});

			await input.focus();
			await page.waitForChanges();

			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).focusCallback)).toBe(true);
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).focusEvent)).toBe(true);
		});

		test('should call onBlur callback and emit blur event when textarea loses focus', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}><button id="next">Next</button>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('textarea');
			const nextButton = page.locator('#next');

			await component.evaluate((element: HTMLKolTextareaElement) => {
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

		test('should call onClick callback and emit click event when textarea is clicked', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('textarea');

			await component.evaluate((element: HTMLKolTextareaElement) => {
				element._on = { onClick: () => ((window as unknown as Record<string, unknown>).clickCallback = true) };
				element.addEventListener('click', () => ((window as unknown as Record<string, unknown>).clickEvent = true));
			});

			await input.click();
			await page.waitForChanges();

			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).clickCallback)).toBe(true);
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).clickEvent)).toBe(true);
		});

		test('should call onInput callback and emit input event with value when textarea value changes', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('textarea');

			await component.evaluate((element: HTMLKolTextareaElement) => {
				element._on = { onInput: (_event: Event, value?: unknown) => ((window as unknown as Record<string, unknown>).inputValue = value) };
				element.addEventListener('input', (event: Event) => ((window as unknown as Record<string, unknown>).inputDetail = (event as CustomEvent).detail));
			});

			await input.fill(TEST_VALUE);
			await page.waitForChanges();

			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).inputValue)).toBe(TEST_VALUE);
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).inputDetail)).toBe(TEST_VALUE);
		});

		test('should call onChange callback and emit change event with value when textarea is blurred after change', async ({ page }) => {
			await setContentWithRetry(page, `<${COMPONENT_NAME} _label="Input"></${COMPONENT_NAME}><button id="next">Next</button>`);
			const component = page.locator(COMPONENT_NAME);
			const input = page.locator('textarea');
			const nextButton = page.locator('#next');

			await component.evaluate((element: HTMLKolTextareaElement) => {
				element._on = { onChange: (_event: Event, value?: unknown) => ((window as unknown as Record<string, unknown>).changeValue = value) };
				element.addEventListener('change', (event: Event) => ((window as unknown as Record<string, unknown>).changeDetail = (event as CustomEvent).detail));
			});

			await input.fill(TEST_VALUE);
			await page.waitForChanges();
			await nextButton.focus();
			await page.waitForChanges();

			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).changeValue)).toBe(TEST_VALUE);
			expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).changeDetail)).toBe(TEST_VALUE);
		});
	});

	testInputCharacterLimit(COMPONENT_NAME);
	testInputMessage<HTMLKolTextareaElement>(COMPONENT_NAME);
	testGetValidity<HTMLKolTextareaElement>(COMPONENT_NAME);

	testInputBehaviorContract<HTMLKolTextareaElement>({
		componentName: COMPONENT_NAME,
		fillAction: async (input) => {
			await input.fill(TEST_VALUE);
		},
		inputSelector: 'textarea.kol-textarea',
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
});
