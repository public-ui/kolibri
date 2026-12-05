import { expect } from '@playwright/test';
import type { E2EPage } from '@stencil/playwright';
import { test } from '@stencil/playwright';

import { setContentWithRetry } from './utils/setContentWithRetry';

/**
 * Library-wide contract of the disabled state, for both disabled models.
 *
 * The focusable model (`disabledBehavior: 'focusable'`) marks a disabled interactive element with
 * `aria-disabled`, keeps it focusable and in the tab order, and ignores every activation. The
 * native model keeps the pre-focusable shape: the native `disabled` attribute, no tab stop. The
 * lint rules `kolibri/no-native-disabled` and `kolibri/common-disabled-bem-modifier` check the
 * source; these tests check the rendered result, including values computed at runtime.
 *
 * The focusable cases register the build entry with the feature flag right after the content is
 * set: the next prop write re-renders, and the components then read the model live.
 */
/** The module entry of the build under test, which exports `register` (see `input-behavior-contract.ts`). */
const MODULE_ENTRY_PATH = `${(process.env.STENCIL_ENTRY_PATH ?? '/build/kolibri').replace(/\/[^/]*$/, '')}/index.esm.js`;

/** Registers no theme and only the `disabledBehavior` feature flag, before the components render. */
const registerWithFocusableModel = async (page: { evaluate: (fn: (entryPath: string) => Promise<void>, arg: string) => Promise<void> }): Promise<void> => {
	await page.evaluate(async (entryPath: string) => {
		const { register } = (await import(entryPath)) as {
			register: (themes: unknown[], loaders: unknown[], options: object) => Promise<unknown>;
		};
		await register([], [], { features: { disabledBehavior: 'focusable' } });
	}, MODULE_ENTRY_PATH);
};

type DisabledCase = {
	tag: string;
	/** Attributes besides `_disabled`. */
	attributes: string;
	/** The interactive element inside the shadow root. */
	selector: string;
	/** The interactive element carries no native `disabled` attribute (`<a>`, `<summary>`): the native
	   model of these is `aria-disabled` with `tabindex="-1"`, and their prevented click still bubbles. */
	ariaBased?: boolean;
};

const OPTIONS = JSON.stringify([
	{ label: 'Option A', value: 'A' },
	{ label: 'Option B', value: 'B' },
]);

const CASES: DisabledCase[] = [
	{ tag: 'kol-button', attributes: `_label="Label"`, selector: 'button' },
	{ tag: 'kol-button-link', attributes: `_label="Label"`, selector: 'button' },
	{ tag: 'kol-popover-button', attributes: `_label="Label"`, selector: 'button' },
	{ tag: 'kol-link', attributes: `_label="Label" _href="#target"`, selector: 'a', ariaBased: true },
	{ tag: 'kol-link-button', attributes: `_label="Label" _href="#target"`, selector: 'a', ariaBased: true },
	{ tag: 'kol-accordion', attributes: `_label="Label"`, selector: 'summary', ariaBased: true },
	{ tag: 'kol-details', attributes: `_label="Label"`, selector: 'summary', ariaBased: true },
	{ tag: 'kol-input-text', attributes: `_label="Label" _value="abc"`, selector: 'input' },
	{ tag: 'kol-input-email', attributes: `_label="Label" _value="a@b.de"`, selector: 'input' },
	{ tag: 'kol-input-password', attributes: `_label="Label" _value="secret" _visibility-toggle`, selector: 'input' },
	{ tag: 'kol-input-number', attributes: `_label="Label" _value="5"`, selector: 'input' },
	{ tag: 'kol-input-date', attributes: `_label="Label" _value="2024-01-01"`, selector: 'input' },
	{ tag: 'kol-input-color', attributes: `_label="Label" _value="#ff0000"`, selector: 'input' },
	{ tag: 'kol-input-file', attributes: `_label="Label"`, selector: 'input' },
	{ tag: 'kol-input-range', attributes: `_label="Label" _value="5"`, selector: 'input[type="number"]' },
	{ tag: 'kol-input-checkbox', attributes: `_label="Label"`, selector: 'input' },
	{ tag: 'kol-input-radio', attributes: `_label="Label" _options='${OPTIONS}'`, selector: 'input' },
	{ tag: 'kol-textarea', attributes: `_label="Label" _value="abc"`, selector: 'textarea' },
	{ tag: 'kol-select', attributes: `_label="Label" _options='${OPTIONS}' _value='["A"]'`, selector: 'select' },
	{ tag: 'kol-single-select', attributes: `_label="Label" _options='${OPTIONS}' _value="A"`, selector: 'input' },
	{ tag: 'kol-combobox', attributes: `_label="Label" _suggestions='["A","B"]' _value="A"`, selector: 'input' },
];

const ACTIVATION_EVENTS = ['change', 'click', 'input', 'select', 'toggle'];

type RecordedWindow = Window & { __activations?: string[] };

/** Records every activation of the component: DOM events that reach the host and the `_on` callbacks. */
const wireActivationRecording = async (page: E2EPage, tag: string): Promise<void> => {
	const originalLabel: unknown = await page.locator(tag).evaluate((element: HTMLElement & { _label?: unknown; _on?: unknown }, eventTypes: string[]) => {
		const activations: string[] = [];
		(window as RecordedWindow).__activations = activations;
		eventTypes.forEach((type) =>
			element.addEventListener(type, (event: Event) => {
				/* `host.click()` on a component without its own `click()` method dispatches a native click on
					   the host itself; that is no activation of the element inside. */
				if (event.composedPath()[0] !== element || event instanceof CustomEvent) {
					activations.push(`event:${type}`);
				}
			}),
		);
		element._on = {
			onChange: () => activations.push('callback:change'),
			onClick: () => activations.push('callback:click'),
			onInput: () => activations.push('callback:input'),
			onSelect: () => activations.push('callback:select'),
			onToggle: () => activations.push('callback:toggle'),
		};
		return element._label;
	}, ACTIVATION_EVENTS);

	/* The focusable cases register their feature flag after the content is set, and the components
	   read the model live at render time. Writing the label forces the re-render that applies the
	   model to components without an `_on` prop (e.g. kol-popover-button); the original label is
	   restored afterwards. */
	const probeLabel = `${typeof originalLabel === 'string' && originalLabel.length > 0 ? originalLabel : 'Label'} (disabled contract probe)`;
	await page.locator(tag).evaluate((element: HTMLElement & { _label?: unknown }, label: string) => {
		element._label = label;
	}, probeLabel);
	await page.waitForChanges();
	await page.locator(tag).evaluate(
		(element: HTMLElement & { _label?: unknown }, label: string) => {
			element._label = label;
		},
		typeof originalLabel === 'string' && originalLabel.length > 0 ? originalLabel : 'Label',
	);
	await page.waitForChanges();
};

for (const { tag, attributes, selector, ariaBased } of CASES) {
	test.describe(`${tag} when disabled in the focusable model`, () => {
		test.beforeEach(async ({ page }) => {
			await setContentWithRetry(page, `<button id="before">before</button><${tag} ${attributes} _disabled></${tag}><button id="after">after</button>`);
			// The register options set the model for the renders that follow: the `_on` write below re-renders.
			await registerWithFocusableModel(page);
			await wireActivationRecording(page, tag);
		});

		test('renders aria-disabled and no native disabled attribute', async ({ page }) => {
			await expect(page.locator(`${tag} ${selector}`).first()).toHaveAttribute('aria-disabled', 'true');

			const nativeDisabled = await page.locator(tag).evaluate((element: HTMLElement) => {
				const found: string[] = [];
				const walk = (root: Element | ShadowRoot) => {
					root.querySelectorAll('*').forEach((node) => {
						if (node.hasAttribute('disabled') && !['OPTGROUP', 'OPTION'].includes(node.tagName)) {
							found.push(node.tagName.toLowerCase());
						}
						if (node.shadowRoot) {
							walk(node.shadowRoot);
						}
					});
				};
				walk(element.shadowRoot ?? element);
				return found;
			});
			expect(nativeDisabled).toEqual([]);
		});

		test('is reachable with the Tab key', async ({ page }) => {
			await page.locator('#before').focus();
			await page.keyboard.press('Tab');

			await expect(page.locator(`${tag} ${selector}`).first()).toBeFocused();
		});

		test('takes the focus through the focus() method', async ({ page }) => {
			await page.locator(tag).evaluate(async (element: HTMLElement) => await element.focus());
			await page.waitForChanges();

			await expect(page.locator(`${tag} ${selector}`).first()).toBeFocused();
		});

		test('ignores clicks, keys, typing and the click() method', async ({ page }) => {
			const readState = () =>
				page
					.locator(tag)
					.evaluate((element: HTMLElement & { _value?: unknown; _checked?: unknown }) =>
						JSON.stringify({ checked: element._checked, value: element._value, url: location.hash }),
					);
			const before = await readState();
			const interactive = page.locator(`${tag} ${selector}`).first();

			await interactive.click({ force: true });
			await interactive.focus();
			for (const key of ['Enter', 'Space', 'ArrowDown', 'ArrowUp']) {
				await page.keyboard.press(key);
			}
			await page.keyboard.type('xyz');
			await page.locator(tag).evaluate(async (element: HTMLElement) => await element.click());
			await page.waitForChanges();

			expect(await page.evaluate(() => (window as RecordedWindow).__activations)).toEqual([]);
			expect(await readState()).toBe(before);
		});
	});

	test.describe(`${tag} when disabled in the native model`, () => {
		test.beforeEach(async ({ page }) => {
			await setContentWithRetry(page, `<button id="before">before</button><${tag} ${attributes} _disabled></${tag}><button id="after">after</button>`);
			await wireActivationRecording(page, tag);
		});

		test('renders the native disabled attribute and no aria-disabled marking', async ({ page }) => {
			const interactive = page.locator(`${tag} ${selector}`).first();
			// Anchors and summaries carry no native `disabled` attribute: their native model is
			// `aria-disabled` with `tabindex="-1"`, and their prevented click still bubbles.
			if (ariaBased) {
				await expect(interactive).toHaveAttribute('aria-disabled', 'true');
				await expect(interactive).toHaveAttribute('tabindex', '-1');
			} else {
				await expect(interactive).toHaveAttribute('disabled');
				await expect(interactive).not.toHaveAttribute('aria-disabled');
			}
		});

		test('is skipped by the Tab key', async ({ page }) => {
			await page.locator('#before').focus();
			await page.keyboard.press('Tab');

			await expect(page.locator('#after')).toBeFocused();
			await expect(page.locator(`${tag} ${selector}`).first()).not.toBeFocused();
		});

		test('ignores clicks, keys, typing and the click() method', async ({ page }) => {
			const readState = () =>
				page
					.locator(tag)
					.evaluate((element: HTMLElement & { _value?: unknown; _checked?: unknown }) =>
						JSON.stringify({ checked: element._checked, value: element._value, url: location.hash }),
					);
			const before = await readState();
			const interactive = page.locator(`${tag} ${selector}`).first();

			await interactive.click({ force: true });
			await interactive.focus();
			for (const key of ['Enter', 'Space', 'ArrowDown', 'ArrowUp']) {
				await page.keyboard.press(key);
			}
			await page.keyboard.type('xyz');
			await page.locator(tag).evaluate(async (element: HTMLElement) => await element.click());
			await page.waitForChanges();

			const activations = (await page.evaluate(() => (window as RecordedWindow).__activations)) ?? [];
			// An aria-based element prevents the default action, which leaves the click event free to
			// bubble: the host listener sees it, but no callback runs and no state changes.
			const expected = ariaBased ? activations.filter((activation) => !activation.startsWith('event:click')) : activations;
			expect(expected).toEqual([]);
			expect(await readState()).toBe(before);
		});
	});
}
