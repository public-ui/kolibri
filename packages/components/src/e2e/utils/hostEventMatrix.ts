import type { Locator, Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The event matrix of ADR-021, read from the ADR itself, so that every cell of it is tested. */
const ADR_PATH = join(process.cwd(), '../../docs/arc42/09-architecture-decisions.md');

const COMPOSITION_EVENTS = ['compositionstart', 'compositionupdate', 'compositionend'];
const CLIPBOARD_EVENTS = ['copy', 'cut', 'paste'];
/** Columns that stand for several events, see the notes below the matrix. */
const COLUMN_GROUPS: Record<string, string[]> = { compositionstart: COMPOSITION_EVENTS, paste: CLIPBOARD_EVENTS };

const splitCells = (line: string) =>
	line
		.split('|')
		.slice(1, -1)
		.map((cell) => cell.trim());
const readNames = (cell: string) => [...cell.matchAll(/`([^`]+)`/g)].map(([, name]) => name);

/** The events the matrix lists for each component; `false` for those it must not have. */
export const readEventMatrix = (): Record<string, Record<string, boolean>> => {
	const matrix: Record<string, Record<string, boolean>> = {};
	let columns: string[][] = [];
	readFileSync(ADR_PATH, 'utf8')
		.split('\n')
		.forEach((line) => {
			const [first, , ...cells] = splitCells(line);
			if (first?.startsWith('Component (`kol-`)')) {
				columns = cells.map((cell) => readNames(cell).flatMap((type) => COLUMN_GROUPS[type] ?? [type]));
			} else if (first === undefined) {
				columns = [];
			} else if (columns.length > 0 && cells.length === columns.length && cells.every((cell) => cell === '+' || cell === '-')) {
				readNames(first).forEach((name) => {
					const events = (matrix[`kol-${name}`] ??= {});
					columns.forEach((types, index) => types.forEach((type) => (events[type] = cells[index] === '+')));
				});
			}
		});
	return matrix;
};

type Step = (control: Locator, page: Page) => Promise<void>;

export type MatrixRow = {
	/** The `_on` callbacks of the component, as event names. */
	callbacks?: readonly string[];
	/** The component; `id="host"` is added to it. */
	component: string;
	/** Operates the primary element of both; without it, a character key without a meaning for the control is pressed. */
	key?: string;
	/** The native counterpart; `id="native"` is added to it, unless it is inside a wrapper. */
	native: string;
	/** Events of the native element the component does not have, although the matrix compares it with that element. */
	missing?: readonly string[];
	/** The native element has more events than the counterpart in the matrix; only those the matrix lists are compared. */
	isOtherNative?: boolean;
	/** Events of the matrix the browser never sends for this control. */
	never?: readonly string[];
	/** A click on the primary element also moves the focus, because it opens the list or selects the tab. */
	focusedByClick?: boolean;
	/** The primary element is only visible while it has the focus, so it cannot be clicked. */
	offscreen?: boolean;
	/** KoliBri events of the component without a native counterpart. */
	own?: readonly string[];
	/** Selects the primary element of the component. */
	primary: string;
	/** Further ways to operate the control, for the events that a click and a key do not cause. */
	steps?: Record<string, Step>;
};

/** Events with a KoliBri counterpart in every form field. */
export const FIELD_CALLBACKS = ['blur', 'change', 'click', 'focus', 'input', 'keydown'];

const TEXT_STEPS = (text: string): Record<string, Step> => ({
	compose: (control) =>
		control.evaluate((element, types) => {
			types.forEach((type) => element.dispatchEvent(new CompositionEvent(type, { bubbles: true, cancelable: true, composed: true, data: 'a' })));
		}, COMPOSITION_EVENTS),
	type: async (control, page) => {
		await control.focus();
		await page.keyboard.type(text);
	},
});

export const BUTTON = '<button id="native" type="button">Native</button>';
export const LINK = '<a id="native" href="#link">Native</a>';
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
export const MATRIX: Record<string, MatrixRow> = {
	'kol-button': {
		component: '<kol-button _label="Label"></kol-button>',
		native: BUTTON,
		primary: 'button',
		callbacks: ['blur', 'click', 'focus', 'mousedown'],
	},
	'kol-button-link': {
		component: '<kol-button-link _label="Label"></kol-button-link>',
		native: BUTTON,
		primary: 'button',
		callbacks: ['blur', 'click', 'focus', 'mousedown'],
	},
	'kol-popover-button': { component: '<kol-popover-button _label="Label">Content</kol-popover-button>', native: BUTTON, primary: 'button' },
	'kol-split-button': {
		component: '<kol-split-button _label="Label">Content</kol-split-button>',
		native: BUTTON,
		primary: 'button >> nth=0',
		callbacks: ['blur', 'click', 'focus', 'mousedown'],
	},
	'kol-link': { component: '<kol-link _label="Label" _href="#link"></kol-link>', native: LINK, primary: 'a', callbacks: ['click'] },
	'kol-link-button': { component: '<kol-link-button _label="Label" _href="#link"></kol-link-button>', native: LINK, primary: 'a', callbacks: ['click'] },
	'kol-input-text': {
		component: '<kol-input-text _label="Label"></kol-input-text>',
		native: '<input id="native" />',
		primary: 'input',
		callbacks: FIELD_CALLBACKS,
		steps: TEXT_STEPS('ab'),
	},
	'kol-input-email': {
		component: '<kol-input-email _label="Label"></kol-input-email>',
		native: '<input id="native" type="email" />',
		primary: 'input',
		callbacks: FIELD_CALLBACKS,
		steps: TEXT_STEPS('ab'),
	},
	'kol-input-password': {
		component: '<kol-input-password _label="Label"></kol-input-password>',
		native: '<input id="native" type="password" />',
		primary: 'input',
		callbacks: FIELD_CALLBACKS,
		steps: TEXT_STEPS('ab'),
		never: ['copy', 'cut'],
	},
	'kol-input-number': {
		component: '<kol-input-number _label="Label"></kol-input-number>',
		key: '1',
		native: '<input id="native" type="number" />',
		primary: 'input',
		callbacks: FIELD_CALLBACKS,
		steps: TEXT_STEPS('12'),
	},
	'kol-textarea': {
		component: '<kol-textarea _label="Label"></kol-textarea>',
		native: '<textarea id="native"></textarea>',
		primary: 'textarea',
		callbacks: FIELD_CALLBACKS,
		steps: TEXT_STEPS('ab'),
	},
	'kol-combobox': {
		component: `<kol-combobox _label="Label" _suggestions='["One","Two"]'></kol-combobox>`,
		native: '<input id="native" list="list" /><datalist id="list"><option>One</option></datalist>',
		primary: 'input',
		callbacks: FIELD_CALLBACKS,
		steps: TEXT_STEPS('ab'),
	},
	'kol-input-date': {
		component: '<kol-input-date _label="Label"></kol-input-date>',
		// As wide as the component: WebKit treats a click on a part of the date and one beside the parts differently.
		native: '<input id="native" type="date" style="width: 100%" />',
		primary: 'input',
		callbacks: FIELD_CALLBACKS,
		steps: { fill: (control) => control.fill('2024-01-02') },
	},
	'kol-input-color': {
		component: '<kol-input-color _label="Label"></kol-input-color>',
		native: '<input id="native" type="color" />',
		primary: 'input',
		callbacks: FIELD_CALLBACKS,
		steps: { fill: (control) => control.fill('#112233') },
	},
	'kol-input-file': {
		component: '<kol-input-file _label="Label"></kol-input-file>',
		native: '<input id="native" type="file" />',
		primary: 'input',
		callbacks: FIELD_CALLBACKS,
		steps: {
			cancel: async (control) => void (await control.evaluate((element) => element.dispatchEvent(new Event('cancel', { bubbles: true })))),
			choose: (control) => control.setInputFiles({ buffer: Buffer.from('a'), mimeType: 'text/plain', name: 'a.txt' }),
		},
	},
	'kol-input-range': {
		component: '<kol-input-range _label="Label"></kol-input-range>',
		// The number field is what the user operates; the events are those of `<input type="range">`.
		isOtherNative: true,
		key: '1',
		native: '<input id="native" type="number" value="50" />',
		primary: 'input[type="number"]',
		callbacks: FIELD_CALLBACKS,
		steps: {
			type: async (control, page) => {
				await control.focus();
				await page.keyboard.press('ControlOrMeta+a');
				await page.keyboard.type('6');
			},
		},
	},
	'kol-input-checkbox': {
		component: '<kol-input-checkbox _label="Label"></kol-input-checkbox>',
		key: 'Space',
		native: '<input id="native" type="checkbox" />',
		primary: 'input',
		callbacks: FIELD_CALLBACKS,
	},
	'kol-input-radio': {
		component: `<kol-input-radio _label="Label" _options='${OPTIONS}'></kol-input-radio>`,
		key: 'Space',
		native: '<input id="native" type="radio" name="native" />',
		primary: 'input >> nth=0',
		callbacks: FIELD_CALLBACKS,
	},
	'kol-select': {
		component: `<kol-select _label="Label" _options='${OPTIONS}'></kol-select>`,
		native: '<select id="native"><option>One</option><option>Two</option></select>',
		primary: 'select',
		callbacks: FIELD_CALLBACKS,
		steps: { choose: async (control) => void (await control.selectOption({ index: 1 })) },
	},
	'kol-single-select': {
		component: `<kol-single-select _label="Label" _options='${OPTIONS}'></kol-single-select>`,
		native: '<select id="native"><option>One</option><option>Two</option></select>',
		primary: '.kol-single-select__input',
		callbacks: FIELD_CALLBACKS,
		focusedByClick: true,
		// It has no control that validates itself.
		missing: ['invalid'],
		// A choice takes other steps than in a native select, see the test for it.
		never: ['change', 'input'],
	},
	'kol-accordion': {
		component: '<kol-accordion _label="Label">Content</kol-accordion>',
		native: '<details id="native"><summary>Native</summary>Content</details>',
		primary: 'summary',
		callbacks: ['click', 'toggle'],
	},
	'kol-details': {
		component: '<kol-details _label="Label">Content</kol-details>',
		native: '<details id="native"><summary>Native</summary>Content</details>',
		primary: 'summary',
		callbacks: ['click', 'toggle'],
	},
	'kol-alert': { component: '<kol-alert _label="Label" _has-closer></kol-alert>', native: BUTTON, own: ['close'], primary: 'button' },
	'kol-badge': { component: `<kol-badge _label="Label" _smart-button='{"_label":"Smart"}'></kol-badge>`, native: BUTTON, primary: 'button' },
	'kol-breadcrumb': { component: `<kol-breadcrumb _label="Label" _links='${LINKS}'></kol-breadcrumb>`, native: LINK, primary: 'a >> nth=0' },
	'kol-card': { component: '<kol-card _label="Label" _href="#link" _has-closer></kol-card>', native: LINK, primary: 'a', callbacks: ['blur', 'focus'] },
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
		focusedByClick: true,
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
