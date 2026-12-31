import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { type E2EPage, test } from '@stencil/playwright';

import { setContentWithRetry } from './utils/setContentWithRetry';

/**
 * Compares the events at the host of each interactive component with those of its native counterpart in the same
 * browser, along the event matrix of ADR-021 (`docs/arc42/09-architecture-decisions.md`).
 */

type RecordedEvent = {
	/** Id of the element the focus comes from or goes to. */
	relatedTarget?: string;
	type: string;
};

type MatrixRow = {
	/** The component; `id="host"` is added to it. */
	component: string;
	/** Events of the matrix the native counterpart has besides `COMMON_EVENTS`. */
	events?: readonly string[];
	/** Operates the primary element of both; without it, a character key without a meaning for the control is pressed. */
	key?: string;
	/** The native counterpart; `id="native"` is added to it, unless it is inside a wrapper. */
	native: string;
	/** The primary element is only visible while it has the focus, so it cannot be clicked. */
	offscreen?: boolean;
	/** KoliBri events of the component without a native counterpart. */
	own?: readonly string[];
	/** Selects the primary element of the component. */
	primary: string;
};

type RecordingWindow = Window & { __events?: RecordedEvent[] };

const COMMON_EVENTS = ['blur', 'click', 'focus', 'focusin', 'focusout', 'keydown', 'keyup', 'mousedown', 'mouseup', 'pointerdown', 'pointerup'];
const TEXT_EVENTS = ['beforeinput', 'change', 'compositionstart', 'input', 'invalid', 'paste', 'select'];
const VALUE_EVENTS = ['change', 'input', 'invalid'];
const STATE_EVENTS = ['cancel', 'close', 'reset', 'submit', 'toggle'];
const MATRIX_EVENTS = [...new Set([...COMMON_EVENTS, ...STATE_EVENTS, ...TEXT_EVENTS])];
const FOCUS_EVENTS = ['blur', 'focus', 'focusin', 'focusout'];

const BUTTON = '<button id="native" type="button">Native</button>';
const LINK = '<a id="native" href="#native">Native</a>';
const LINKS = JSON.stringify([
	{ _label: 'One', _href: '#one' },
	{ _label: 'Two', _href: '#two' },
]);
const OPTIONS = JSON.stringify([
	{ label: 'One', value: '1' },
	{ label: 'Two', value: '2' },
]);
const TABLE = `_label="Table" _headers='${JSON.stringify({ horizontal: [[{ key: 'id', label: 'Id', sortDirection: 'NOS' }]] })}' _data='[{"id":1}]'`;

/** A container has no counterpart with these events; its host behaves like the operated control seen from outside. */
const MATRIX: Record<string, MatrixRow> = {
	'kol-button': { component: '<kol-button _label="Label"></kol-button>', native: BUTTON, primary: 'button' },
	'kol-button-link': { component: '<kol-button-link _label="Label"></kol-button-link>', native: BUTTON, primary: 'button' },
	'kol-popover-button': { component: '<kol-popover-button _label="Label">Content</kol-popover-button>', native: BUTTON, primary: 'button' },
	'kol-split-button': { component: '<kol-split-button _label="Label">Content</kol-split-button>', native: BUTTON, primary: 'button >> nth=0' },
	'kol-link': { component: '<kol-link _label="Label" _href="#link"></kol-link>', native: LINK, primary: 'a' },
	'kol-link-button': { component: '<kol-link-button _label="Label" _href="#link"></kol-link-button>', native: LINK, primary: 'a' },
	'kol-input-text': {
		component: '<kol-input-text _label="Label"></kol-input-text>',
		events: TEXT_EVENTS,
		native: '<input id="native" />',
		primary: 'input',
	},
	'kol-input-email': {
		component: '<kol-input-email _label="Label"></kol-input-email>',
		events: TEXT_EVENTS,
		native: '<input id="native" type="email" />',
		primary: 'input',
	},
	'kol-input-password': {
		component: '<kol-input-password _label="Label"></kol-input-password>',
		events: TEXT_EVENTS,
		native: '<input id="native" type="password" />',
		primary: 'input',
	},
	'kol-input-number': {
		component: '<kol-input-number _label="Label"></kol-input-number>',
		events: TEXT_EVENTS,
		key: '1',
		native: '<input id="native" type="number" />',
		primary: 'input',
	},
	'kol-textarea': {
		component: '<kol-textarea _label="Label"></kol-textarea>',
		events: TEXT_EVENTS,
		native: '<textarea id="native"></textarea>',
		primary: 'textarea',
	},
	'kol-combobox': {
		component: `<kol-combobox _label="Label" _suggestions='["One","Two"]'></kol-combobox>`,
		events: TEXT_EVENTS,
		native: '<input id="native" list="list" /><datalist id="list"><option>One</option></datalist>',
		primary: 'input',
	},
	'kol-input-date': {
		component: '<kol-input-date _label="Label"></kol-input-date>',
		events: VALUE_EVENTS,
		// As wide as the component: WebKit treats a click on a part of the date and one beside the parts differently.
		native: '<input id="native" type="date" style="width: 100%" />',
		primary: 'input',
	},
	'kol-input-color': {
		component: '<kol-input-color _label="Label"></kol-input-color>',
		events: ['change', 'input'],
		native: '<input id="native" type="color" />',
		primary: 'input',
	},
	'kol-input-file': {
		component: '<kol-input-file _label="Label"></kol-input-file>',
		events: [...VALUE_EVENTS, 'cancel'],
		native: '<input id="native" type="file" />',
		primary: 'input',
	},
	/* Its events come from the number field, so that is what it behaves like while the user types. */
	'kol-input-range': {
		component: '<kol-input-range _label="Label"></kol-input-range>',
		events: ['beforeinput', 'change', 'input', 'select'],
		key: '1',
		native: '<input id="native" type="number" value="50" />',
		primary: 'input[type="number"]',
	},
	'kol-input-checkbox': {
		component: '<kol-input-checkbox _label="Label"></kol-input-checkbox>',
		events: VALUE_EVENTS,
		key: 'Space',
		native: '<input id="native" type="checkbox" />',
		primary: 'input',
	},
	'kol-input-radio': {
		component: `<kol-input-radio _label="Label" _options='${OPTIONS}'></kol-input-radio>`,
		events: VALUE_EVENTS,
		key: 'Space',
		native: '<input id="native" type="radio" name="native" />',
		primary: 'input >> nth=0',
	},
	'kol-select': {
		component: `<kol-select _label="Label" _options='${OPTIONS}'></kol-select>`,
		events: VALUE_EVENTS,
		native: '<select id="native"><option>One</option><option>Two</option></select>',
		primary: 'select',
	},
	'kol-single-select': {
		component: `<kol-single-select _label="Label" _options='${OPTIONS}'></kol-single-select>`,
		events: VALUE_EVENTS,
		native: '<select id="native"><option>One</option><option>Two</option></select>',
		primary: '.kol-single-select__input',
	},
	'kol-accordion': {
		component: '<kol-accordion _label="Label">Content</kol-accordion>',
		events: ['toggle'],
		native: '<details id="native"><summary>Native</summary>Content</details>',
		primary: 'summary',
	},
	'kol-details': {
		component: '<kol-details _label="Label">Content</kol-details>',
		events: ['toggle'],
		native: '<details id="native"><summary>Native</summary>Content</details>',
		primary: 'summary',
	},
	'kol-alert': { component: '<kol-alert _label="Label" _has-closer></kol-alert>', native: BUTTON, own: ['close'], primary: 'button' },
	'kol-badge': { component: `<kol-badge _label="Label" _smart-button='{"_label":"Smart"}'></kol-badge>`, native: BUTTON, primary: 'button' },
	'kol-breadcrumb': { component: `<kol-breadcrumb _label="Label" _links='${LINKS}'></kol-breadcrumb>`, native: LINK, primary: 'a >> nth=0' },
	'kol-card': { component: '<kol-card _label="Label" _has-closer></kol-card>', native: BUTTON, own: ['close'], primary: 'button' },
	'kol-nav': { component: `<kol-nav _label="Label" _links='${LINKS}'></kol-nav>`, native: LINK, primary: 'a >> nth=0' },
	'kol-pagination': { component: '<kol-pagination _label="Label" _max="10" _page="5"></kol-pagination>', native: BUTTON, primary: 'button >> nth=0' },
	'kol-skip-nav': { component: `<kol-skip-nav _label="Label" _links='${LINKS}'></kol-skip-nav>`, native: LINK, offscreen: true, primary: 'a >> nth=0' },
	'kol-table-stateful': {
		component: `<kol-table-stateful ${TABLE} _pagination='{"_page":1}'></kol-table-stateful>`,
		native: BUTTON,
		primary: 'button:enabled >> nth=0',
	},
	'kol-table-stateless': { component: `<kol-table-stateless ${TABLE}></kol-table-stateless>`, native: BUTTON, primary: 'th button >> nth=0' },
	'kol-tabs': {
		component: `<kol-tabs _label="Label" _tabs='[{"_label":"One"},{"_label":"Two"}]'><div>One</div><div>Two</div></kol-tabs>`,
		native: BUTTON,
		own: ['select'],
		primary: 'button >> nth=0',
	},
	'kol-toolbar': {
		component: `<kol-toolbar _label="Label" _items='[{"type":"button","_label":"One"},{"type":"button","_label":"Two"}]'></kol-toolbar>`,
		native: BUTTON,
		primary: 'button >> nth=0',
	},
	'kol-tree-item': {
		component: '<kol-tree id="tree" _label="Label"><kol-tree-item id="host" _label="Item" _href="#item"></kol-tree-item></kol-tree>',
		native: LINK,
		primary: 'a',
	},
};

const record = (page: Page, selector: string) =>
	page.locator(selector).evaluate((element, types) => {
		// The `focus` and `blur` of a `<summary>` only pass its `<details>` in the capture phase.
		const capture = element instanceof HTMLDetailsElement;
		const events: RecordedEvent[] = [];
		(window as RecordingWindow).__events = events;
		types.forEach((type) =>
			element.addEventListener(
				type,
				(event) => {
					const relatedTarget = (event as FocusEvent).relatedTarget as Element | null | undefined;
					events.push(relatedTarget ? { relatedTarget: relatedTarget.id, type } : { type });
				},
				{ capture },
			),
		);
	}, MATRIX_EVENTS);

const readEvents = (page: Page, types: readonly string[] = MATRIX_EVENTS): Promise<RecordedEvent[]> =>
	page.evaluate((types) => ((window as RecordingWindow).__events?.splice(0) ?? []).filter(({ type }) => types.includes(type)), types);

const readTypes = async (page: Page) => (await readEvents(page)).map(({ type }) => type);

const mount = async (page: Page & E2EPage, { component, native }: Pick<MatrixRow, 'component' | 'native'>) => {
	const host = component.includes('id="host"') ? component : component.replace(/^<kol-[a-z-]+/, '$& id="host"');
	await setContentWithRetry(page, `<button id="before">Before</button>${host}<button id="between">Between</button>${native}<button id="after">After</button>`);
	await page.waitForChanges();
};

/** Tabs through the host or its counterpart and returns the focus events there. `pause` is the time the focus rests on each stop. */
const tabThrough = async (page: Page, pause = 0, [from, selector, to] = ['before', '#host', 'between']) => {
	await record(page, selector);
	await page.locator(`#${from}`).focus();
	for (let presses = 0; presses < 30 && (await page.evaluate(() => document.activeElement?.id)) !== to; presses++) {
		await page.keyboard.press('Tab');
		await page.waitForTimeout(pause);
	}
	await expect(page.locator(`#${to}`)).toBeFocused();
	return readEvents(page, FOCUS_EVENTS);
};

/** Clicks the primary element, then moves the focus away. */
const click = async (page: Page & E2EPage, selector: string, primary: string) => {
	await record(page, selector);
	await page.locator(primary).click();
	// The `toggle` of a disclosure comes in a task of its own.
	await page.waitForTimeout(50);
	await page.locator('#after').focus();
	await page.waitForChanges();
	return readTypes(page);
};

/** Focuses the primary element, presses the key on it, then moves the focus away. */
const press = async (page: Page & E2EPage, selector: string, primary: string, key: string) => {
	await record(page, selector);
	await page.locator(primary).focus();
	await page.keyboard.press(key);
	await page.locator('#after').focus();
	await page.waitForChanges();
	return readTypes(page);
};

test.describe('Events at the host', () => {
	Object.entries(MATRIX).forEach(([tag, row]) => {
		const primary = `#host >> ${row.primary}`;
		const nativePrimary = row.native.startsWith('<details') ? '#native summary' : '#native';
		const withoutOwn = (types: string[]) => types.filter((type) => !row.own?.includes(type));
		// `kol-tree` is a tab stop itself and hands the focus on to its first item asynchronously.
		const [from, pause] = tag === 'kol-tree-item' ? ['tree', 100] : ['before', 0];
		const missing = MATRIX_EVENTS.filter((type) => !COMMON_EVENTS.includes(type) && !row.events?.includes(type));

		test.describe(tag, () => {
			test('emits one focus and one blur for a visit with the keyboard', async ({ page }) => {
				await mount(page, row);
				const events = await tabThrough(page, pause);
				// WebKit sends no `focusin` when a date field takes the focus from the keyboard.
				const nativeTypes = (await tabThrough(page, 0, ['between', '#native', 'after'])).map(({ type }) => type);
				expect(nativeTypes).toEqual(expect.arrayContaining(['blur', 'focus', 'focusout']));
				expect(events).toEqual(
					[
						{ relatedTarget: from, type: 'focus' },
						{ relatedTarget: from, type: 'focusin' },
						{ relatedTarget: 'between', type: 'blur' },
						{ relatedTarget: 'between', type: 'focusout' },
					].filter(({ type }) => nativeTypes.includes(type)),
				);
			});

			test('emits the events of its native counterpart on click', async ({ page }) => {
				test.skip(row.offscreen === true, 'There is nothing to click with the pointer.');
				await mount(page, row);
				const events = withoutOwn(await click(page, '#host', primary));
				expect(events).toEqual(await click(page, '#native', nativePrimary));
				expect(events.filter((type) => missing.includes(type))).toEqual([]);
			});

			test('emits the events of its native counterpart on a key', async ({ page }) => {
				await mount(page, row);
				const events = withoutOwn(await press(page, '#host', primary, row.key ?? 'x'));
				expect(events).toEqual(await press(page, '#native', nativePrimary, row.key ?? 'x'));
				expect(events.filter((type) => missing.includes(type))).toEqual([]);
			});
		});
	});

	test('kol-tree emits one focus and one blur for a visit with the keyboard', async ({ page }) => {
		await mount(page, { component: '<kol-tree _label="Label"><kol-tree-item _label="Item" _href="#item"></kol-tree-item></kol-tree>', native: LINK });
		// The items are slotted: the focus leaves the tree for them, and their bubbling events pass through it.
		expect((await tabThrough(page, 100)).filter(({ type }) => type === 'blur' || type === 'focus').map(({ type }) => type)).toEqual(['focus', 'blur']);
	});

	test('a field holds change and blur while the focus is on its smart button', async ({ page }) => {
		await mount(page, { component: `<kol-input-text _label="Label" _smart-button='{"_label":"Smart"}'></kol-input-text>`, native: BUTTON });
		await record(page, '#host');
		await page.locator('#before').focus();
		await page.keyboard.press('Tab');
		await page.keyboard.type('a');
		expect((await readTypes(page)).filter((type) => !type.startsWith('key'))).toEqual(['focus', 'focusin', 'beforeinput', 'input']);

		await page.keyboard.press('Tab');
		await expect(page.locator('#host button')).toBeFocused();
		expect((await readTypes(page)).filter((type) => !type.startsWith('key'))).toEqual([]);

		await page.keyboard.press('Tab');
		await expect(page.locator('#between')).toBeFocused();
		expect((await readTypes(page)).filter((type) => !type.startsWith('key'))).toEqual(['change', 'blur', 'focusout']);
	});

	['kol-button', 'kol-input-checkbox', 'kol-input-number', 'kol-input-text', 'kol-link', 'kol-select', 'kol-single-select'].forEach((tag) => {
		test(`a disabled ${tag} emits no click, focus and value events`, async ({ page }) => {
			const { component, primary } = MATRIX[tag];
			await mount(page, { component: component.replace(tag, `${tag} _disabled`), native: BUTTON });
			await record(page, '#host');
			await page.locator(`#host >> ${primary}`).click({ force: true });
			await page.keyboard.press('x');
			await page.locator('#after').focus();
			expect(await readEvents(page, ['click', 'change', 'input', ...FOCUS_EVENTS])).toEqual([]);
		});
	});

	[
		{ hidden: 'button >> nth=0', tag: 'kol-input-number' },
		{ hidden: 'input[type="range"]', tag: 'kol-input-range' },
	].forEach(({ hidden, tag }) => {
		test(`the aria-hidden control of ${tag} only causes the focus and value events of the field`, async ({ page }) => {
			const { component } = MATRIX[tag];
			await mount(page, { component: component.replace(tag, `${tag} _value="10"`), native: BUTTON });
			await record(page, '#host');
			await page.locator(`#host >> ${hidden}`).click();
			await page.waitForChanges();
			expect(await page.locator('#host').evaluate((host) => host.shadowRoot?.activeElement?.getAttribute('type'))).toBe('number');
			await page.locator('#after').focus();
			expect((await readTypes(page)).sort()).toEqual(['blur', 'change', 'focus', 'focusin', 'focusout', 'input']);
		});
	});

	[
		{ close: 'closeModal', open: 'openModal', tag: 'kol-dialog' },
		{ close: 'close', open: 'open', tag: 'kol-drawer' },
		{ close: 'closeModal', open: 'openModal', tag: 'kol-modal' },
	].forEach(({ close, open, tag }) => {
		test(`${tag} emits the state events of a native dialog`, async ({ page }) => {
			await mount(page, { component: `<${tag} _label="Label">Content</${tag}>`, native: '<dialog id="native">Content</dialog>' });
			const openAndClose = async (id: string, methods: string[]) => {
				await record(page, id);
				for (const method of methods) {
					await page.locator(id).evaluate((element, method) => (element as unknown as Record<string, () => void>)[method](), method);
					await page.waitForTimeout(400);
				}
				return (await readTypes(page)).filter((type) => STATE_EVENTS.includes(type)).sort();
			};
			expect(await openAndClose('#host', [open, close])).toEqual(await openAndClose('#native', ['showModal', 'close']));
		});
	});
});
