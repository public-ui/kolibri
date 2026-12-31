import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { type E2EPage, test } from '@stencil/playwright';

import { BUTTON, FIELD_CALLBACKS, LINK, MATRIX, type MatrixRow, readEventMatrix } from './utils/hostEventMatrix';
import { setContentWithRetry } from './utils/setContentWithRetry';

/**
 * Compares the events at the host of each interactive component with those of its native counterpart in the same
 * browser, along the event matrix of ADR-021 (`docs/arc42/09-architecture-decisions.md`).
 */

type RecordedEvent = {
	/** Class, propagation and `key`: what a listener can tell about the event besides its type. */
	data: string;
	/** Whether KoliBri emitted the event or completed it with its `detail`. */
	isKoliBri: boolean;
	/** Id of the element the focus or the pointer comes from or goes to. */
	relatedTarget?: string;
	type: string;
};

type RecordingWindow = Window & { __calls?: string[]; __events?: RecordedEvent[]; __recorded?: Element };

const EVENT_MATRIX = readEventMatrix();
const MATRIX_EVENTS = [...new Set(Object.values(EVENT_MATRIX).flatMap((events) => Object.keys(events)))];
/** Every element has these; `touch*` and the drag events need other devices. */
const GENERIC_EVENTS = [
	'auxclick',
	'contextmenu',
	'dblclick',
	'mouseenter',
	'mouseleave',
	'mouseout',
	'mouseover',
	'pointerenter',
	'pointerleave',
	'pointerout',
	'pointerover',
	'wheel',
];
const FOCUS_EVENTS = ['blur', 'focus', 'focusin', 'focusout'];
/** Marks in the recording when the control was operated and the focus starts to leave it. */
const LEAVE = 'leave';
const STATE_EVENTS = ['cancel', 'close', 'reset', 'submit', 'toggle'];
const INNER_CONTROLS = 'a[href], button, input, select, summary, textarea, [tabindex]';
/** `kol-form`, the dialogs and `kol-tree` need another setup and have tests of their own below. */
const SEPARATE_ROWS = ['kol-dialog', 'kol-drawer', 'kol-form', 'kol-modal', 'kol-tree'];

/** Records the events at one element; a second call for another element replaces the first. */
const record = (page: Page, selector: string) =>
	page.locator(selector).evaluate(
		(element, types) => {
			const recording = window as RecordingWindow;
			recording.__events = [];
			recording.__recorded = element;
			if (element.hasAttribute('data-recorded')) {
				return;
			}
			element.setAttribute('data-recorded', '');
			types.forEach((type) =>
				element.addEventListener(
					type,
					(event) => {
						if (recording.__recorded !== element) {
							return;
						}
						const { bubbles, cancelable, composed } = event;
						const { key, relatedTarget } = event as FocusEvent & KeyboardEvent;
						recording.__events?.push({
							data: [event.constructor.name, bubbles && 'bubbles', cancelable && 'cancelable', composed && 'composed', key].filter(Boolean).join(' '),
							isKoliBri: Object.prototype.hasOwnProperty.call(event, 'detail'),
							...(relatedTarget ? { relatedTarget: (relatedTarget as Element).id } : {}),
							type,
						});
					},
					// The `focus` and `blur` of a `<summary>` only pass its `<details>` in the capture phase.
					{ capture: element instanceof HTMLDetailsElement && (type === 'blur' || type === 'focus') },
				),
			);
		},
		[...MATRIX_EVENTS, ...GENERIC_EVENTS],
	);

const readEvents = (page: Page, types: readonly string[] = MATRIX_EVENTS): Promise<RecordedEvent[]> =>
	page.evaluate((types) => ((window as RecordingWindow).__events?.splice(0) ?? []).filter(({ type }) => types.includes(type)), types);

/** What a listener can compare between a component and its native counterpart. */
const readComparable = async (page: Page, types: readonly string[] = [...MATRIX_EVENTS, ...GENERIC_EVENTS]) =>
	(await readEvents(page, types)).map(({ data, relatedTarget, type }) => ({ data, relatedTarget, type }));

const readTypes = async (page: Page, types?: readonly string[]) => (await readEvents(page, types)).map(({ type }) => type);

const mount = async (page: Page & E2EPage, { component, native }: Pick<MatrixRow, 'component' | 'native'>) => {
	const host = component.includes('id="host"') ? component : component.replace(/^<kol-[a-z-]+/, '$& id="host"');
	// The native element has a fixed place, so that an animation of the component does not move it under the pointer.
	await setContentWithRetry(
		page,
		`<style>body { padding-top: 60px; } #before { left: 0; position: fixed; top: 0; } #native:not(dialog) { left: 0; position: absolute; top: 600px; }</style><p id="text" style="margin: 0">Text</p><button id="before">Before</button>${host}<button id="between">Between</button>${native}<button id="after">After</button>`,
	);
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
	return (await readEvents(page, FOCUS_EVENTS)).map(({ relatedTarget, type }) => ({ relatedTarget, type }));
};

/** The ways each control is operated; a row adds those its value events need. */
type Step = [name: string, operate: (control: Locator, page: Page) => Promise<void>];

const getSteps = ({ callbacks, key = 'x', offscreen, steps }: MatrixRow, isTextField = false): Step[] => [
	[
		'key',
		async (control, page) => {
			await control.focus();
			await page.keyboard.press(key);
		},
	],
	...(callbacks === FIELD_CALLBACKS
		? []
		: ([
				[
					'enter',
					async (control, page) => {
						await control.focus();
						await page.keyboard.press('Enter');
					},
				],
			] as Step[])),
	...Object.entries(steps ?? {}),
	[
		'shortcuts',
		async (control, page) => {
			await control.focus();
			if (!isTextField) {
				// The clipboard events go to the element where the selection starts. Without this one, WebKit selects the content of
				// the component on Ctrl+A, but the whole page for the native element.
				await page.evaluate(() => getSelection()?.selectAllChildren(document.querySelector('#text')!));
			}
			// Leaves text fields empty, so that a double click has nothing to select whatever place it hits.
			for (const shortcut of isTextField ? ['a', 'c', 'v', 'a', 'x'] : ['c', 'v', 'x']) {
				await page.keyboard.press(`ControlOrMeta+${shortcut}`);
			}
		},
	],
	// After the keys, because the picker that a click opens takes them.
	...(offscreen
		? []
		: ([
				['click', (control) => control.click()],
				[
					'pointer',
					async (control, page) => {
						await control.hover();
						await page.mouse.wheel(0, 1);
						await control.dblclick();
						await control.click({ button: 'right' });
					},
				],
			] as Step[])),
	[
		'validate',
		(control) =>
			control.evaluate((element) => {
				if (element instanceof HTMLInputElement || element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement) {
					element.required = true;
					if (element instanceof HTMLSelectElement) {
						element.selectedIndex = -1;
					} else if (element instanceof HTMLInputElement && (element.type === 'checkbox' || element.type === 'radio')) {
						element.checked = false;
					} else {
						element.value = '';
					}
					element.checkValidity();
				}
			}),
	],
];

/** Lists the calls of the `_on` callbacks of the component by the type of their event. */
const recordCalls = async (page: Page & E2EPage, types: readonly string[]) => {
	await page.locator('#host').evaluate((host, types) => {
		const calls: string[] = [];
		(window as RecordingWindow).__calls = calls;
		const names: Record<string, string> = { keydown: 'onKeyDown', mousedown: 'onMouseDown' };
		if (types.length > 0) {
			(host as HTMLKolInputTextElement)._on = Object.fromEntries(
				types.map((type) => [names[type] ?? `on${type[0].toUpperCase()}${type.slice(1)}`, () => calls.push(type)]),
			);
		}
	}, types);
	await page.waitForChanges();
};

const readCalls = (page: Page) => page.evaluate(() => (window as RecordingWindow).__calls!.splice(0));

/** Leaves out what depends on more than the component: the time an asynchronous event takes and the size of the field. */
const toSequence = <T extends { type: string }>(events: T[], step: string): T[] => {
	// The file dialog and the disclosure report their state in a task of their own.
	const isAsync = ({ type }: T) => type === 'cancel' || type === 'toggle';
	if (step === 'pointer') {
		// Two quick clicks can cause one or two of them, and a double click selects text only where it hits some.
		return events.filter((event) => !isAsync(event) && event.type !== 'select');
	}
	return [...events.filter((event) => !isAsync(event)), ...events.filter(isAsync)];
};

/** Operates the control with the pointer and the focus coming from outside and going back there. */
const operate = async (page: Page & E2EPage, selector: string, control: string, step: Step[1]) => {
	await page.locator('#before').hover();
	await page.locator('#before').focus();
	await record(page, selector);
	await step(page.locator(control), page);
	// `select` and the `toggle` of a disclosure come in a task of their own.
	await page.waitForTimeout(50);
	await page.evaluate((type) => (window as RecordingWindow).__events?.push({ data: '', isKoliBri: false, type }), LEAVE);
	await page.locator('#before').hover({ force: true });
	await page.locator('#after').focus();
	await page.waitForChanges(0);
};

test.describe('Events at the host', () => {
	test('every component of the matrix is tested', () => {
		expect([...Object.keys(MATRIX), ...SEPARATE_ROWS].sort()).toEqual(Object.keys(EVENT_MATRIX).sort());
	});

	Object.entries(MATRIX).forEach(([tag, row]) => {
		const primary = `#host >> ${row.primary}`;
		const nativePrimary = row.native.startsWith('<details') ? '#native summary' : '#native';
		// `kol-tree` is a tab stop itself and hands the focus on to its first item asynchronously.
		const [from, pause] = tag === 'kol-tree-item' ? ['tree', 100] : ['before', 0];
		const events = EVENT_MATRIX[tag];
		const expected = Object.keys(events).filter((type) => events[type] && ![...(row.missing ?? []), ...(row.never ?? [])].includes(type));

		test.describe(tag, () => {
			test('emits one focus and one blur for a visit with the keyboard', async ({ page }) => {
				await mount(page, row);
				const events = await tabThrough(page, pause);
				// Differs in WebKit: a color field is no tab stop, and a date field sends no `focusin` when the keyboard focuses it.
				const nativeTypes = (await tabThrough(page, 0, ['between', '#native', 'after'])).map(({ type }) => type);
				expect(events).toEqual(
					[
						{ relatedTarget: from, type: 'focus' },
						{ relatedTarget: from, type: 'focusin' },
						{ relatedTarget: 'between', type: 'blur' },
						{ relatedTarget: 'between', type: 'focusout' },
					].filter(({ type }) => nativeTypes.includes(type)),
				);
			});

			test('emits exactly the events of its native counterpart and calls `_on` with them', async ({ page, browserName }) => {
				await mount(page, row);
				await recordCalls(page, row.callbacks ?? []);
				const seen = new Set<string>();
				for (const [name, step] of getSteps(row, events.paste || row.isOtherNative)) {
					await test.step(name, async () => {
						await operate(page, '#native', nativePrimary, step);
						const native = (await readComparable(page, [...(row.isOtherNative ? expected : MATRIX_EVENTS), ...GENERIC_EVENTS, LEAVE])).filter(
							({ type }) => !row.missing?.includes(type),
						);
						native.forEach(({ type }) => seen.add(type));

						await operate(page, '#host', primary, step);
						const host = (await readEvents(page, [...MATRIX_EVENTS, ...GENERIC_EVENTS, LEAVE])).filter(({ type }) => !row.own?.includes(type));
						expect.soft((await readCalls(page)).sort(), `${name}: _on`).toEqual(
							host
								.map(({ type }) => type)
								.filter((type) => row.callbacks?.includes(type))
								.sort(),
						);
						const comparable = host.map(({ data, relatedTarget, type }) => ({ data, relatedTarget, type }));
						expect.soft(toSequence(comparable, name), name).toEqual(toSequence(native, name));
						// A native event of the same name must not slip through next to or instead of the KoliBri event.
						const leaked = host.filter(({ isKoliBri, type }) => !isKoliBri && ['blur', 'focus', ...(row.callbacks ?? [])].includes(type));
						expect.soft(leaked, `${name}: native events`).toEqual([]);
					});
				}
				if (browserName === 'chromium') {
					// The native element confirms every cell of the matrix: it has the events with a `+` and none of those with a `-`.
					const unreachable = row.offscreen ? ['mousedown', 'mouseup', 'pointerdown', 'pointerup'] : [];
					expect(MATRIX_EVENTS.filter((type) => seen.has(type))).toEqual(
						MATRIX_EVENTS.filter((type) => expected.includes(type) && !unreachable.includes(type)),
					);
				}
			});

			test('stays silent while the focus moves inside', async ({ page }) => {
				await mount(page, row);
				if (row.callbacks === FIELD_CALLBACKS) {
					await page.locator('#host').evaluate((host: HTMLKolInputTextElement) => {
						host._infoPopover = { _content: 'Info', _icons: 'kolicon-info', _label: 'Info' };
						host._smartButton = { _label: 'Smart' };
					});
					await page.waitForChanges();
				}
				await page.locator('#before').focus();
				await record(page, '#host');
				const moves = await page.locator('#host').evaluate((host, selector) => {
					const controls = [...host.shadowRoot!.querySelectorAll<HTMLElement>(selector)].filter((control) => {
						control.focus();
						return host.shadowRoot!.activeElement === control;
					});
					controls.reverse().forEach((control) => control.focus());
					return controls.length;
				}, INNER_CONTROLS);
				expect(moves).toBeGreaterThan(0);
				expect(await readTypes(page, FOCUS_EVENTS)).toEqual(['focus', 'focusin']);
				await page.locator('#after').focus();
				expect(await readTypes(page, FOCUS_EVENTS)).toEqual(['blur', 'focusout']);
			});

			test('focus() and click() act like the native methods', async ({ page }) => {
				await mount(page, row);
				const methods = await page
					.locator('#host')
					.evaluate((host) => (['click', 'focus'] as const).filter((method) => (host as HTMLElement)[method] !== HTMLElement.prototype[method]));
				for (const method of methods) {
					const call = (control: Locator) =>
						control.evaluate(async (element, method) => {
							const host = (element.getRootNode() as ShadowRoot).host as HTMLElement | undefined;
							await (host ?? (element as HTMLElement))[method]();
						}, method);
					await operate(page, '#native', nativePrimary, call);
					const native = await readTypes(page);
					await operate(page, '#host', primary, call);
					const host = (await readTypes(page)).filter((type) => !row.own?.includes(type));
					const focuses = method === 'click' && row.focusedByClick;
					expect.soft(host, method).toEqual(focuses ? ['focus', 'focusin', ...native, 'blur', 'focusout'] : native);
				}
			});

			test('emits no click, focus and value events while it is disabled', async ({ page }) => {
				await mount(page, { ...row, component: row.component.replace(tag, `${tag} _disabled`) });
				test.skip(!(await page.locator('#host').evaluate((host) => '_disabled' in host)), 'The component cannot be disabled.');
				await record(page, '#host');
				await page.locator(primary).click({ force: true });
				await page.keyboard.press('x');
				await page.locator('#after').focus();
				expect(await readTypes(page, ['click', 'change', 'input', 'toggle', ...FOCUS_EVENTS])).toEqual([]);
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

	test('a field with a clear button reports the cleared value like a native search field', async ({ page }) => {
		await mount(page, { component: `<kol-input-text _label="Label" _type="search" _value="a"></kol-input-text>`, native: BUTTON });
		await page.locator('#before').focus();
		await record(page, '#host');
		await page.locator('#host >> button').click();
		await page.waitForChanges();
		expect((await readTypes(page, ['change', 'click', 'input', ...FOCUS_EVENTS])).sort()).toEqual(['click', 'focus', 'focusin', 'input']);
		await page.locator('#after').focus();
		expect(await readTypes(page)).toEqual(['change', 'blur', 'focusout']);
	});

	test('kol-single-select emits the value events of a native select for a choice', async ({ page }) => {
		await mount(page, MATRIX['kol-single-select']);
		const types = ['change', 'input', LEAVE, ...FOCUS_EVENTS];
		await operate(page, '#native', '#native', async (control) => {
			await control.focus();
			await control.selectOption({ index: 1 });
		});
		const native = await readTypes(page, types);
		await operate(page, '#host', '#host >> [role="combobox"]', async (control) => {
			await control.focus();
			await page.keyboard.press('ArrowDown');
			await expect(page.locator('#host input[type="text"]:focus, #host input[type="search"]:focus')).toBeVisible();
			await page.keyboard.press('End');
			await page.keyboard.press('Enter');
		});
		expect(await readTypes(page, types)).toEqual(native);
	});

	test('the events of slotted content pass through the host without a focus and blur of its own', async ({ page }) => {
		await mount(page, { component: '<kol-details _label="Label" _open><button id="slotted">Slotted</button></kol-details>', native: BUTTON });
		await page.locator('#before').focus();
		await record(page, '#host');
		await page.locator('#slotted').focus();
		await page.keyboard.press('x');
		await page.locator('#after').focus();
		expect(await readTypes(page)).toEqual(['focusin', 'keydown', 'keyup', 'focusout']);

		await page.locator('#host >> summary').focus();
		await page.locator('#slotted').focus();
		expect(await readTypes(page, ['blur', 'focus'])).toEqual(['focus', 'blur']);
	});

	test('kol-tree passes the events of its items on', async ({ page }) => {
		await mount(page, {
			component: '<kol-tree _label="Label"><kol-tree-item id="item" _label="Item" _href="#link"></kol-tree-item></kol-tree>',
			native: '<div id="native"><a href="#link">Native</a></div>',
		});
		const events = EVENT_MATRIX['kol-tree'];
		// The boundary the focus crosses is the one of the item.
		const types = MATRIX_EVENTS.filter((type) => !['blur', 'focus'].includes(type));
		for (const [name, step] of getSteps(MATRIX['kol-tree-item'])) {
			await operate(page, '#native', '#native a', step);
			const native = await readComparable(
				page,
				types.filter((type) => events[type]),
			);
			await operate(page, '#host', '#item >> a', step);
			expect.soft(await readComparable(page, types), name).toEqual(native);
		}
	});

	['submit', 'reset'].forEach((type) => {
		test(`kol-form emits the events of a native form on ${type}`, async ({ page }) => {
			await mount(page, {
				component: `<kol-form><button id="inside" type="button">Inside</button><kol-button id="operate" _label="Label" _type="${type}"></kol-button></kol-form>`,
				native: `<form id="native"><button type="button">Inside</button><button id="native-operate" type="${type}">Label</button></form>`,
			});
			await page.evaluate(() => document.addEventListener('submit', (event) => event.preventDefault()));
			await page.locator('#native').evaluate((form) => form.addEventListener('submit', (event) => event.preventDefault()));
			const events = EVENT_MATRIX['kol-form'];
			// The boundary the focus crosses is the one of the slotted control.
			const types = MATRIX_EVENTS.filter((type) => !['blur', 'focus'].includes(type));
			// Chromium marks its `submit` as composed, the HTML standard does not.
			const readForm = async (types: readonly string[]) =>
				(await readComparable(page, types)).map((event) => (event.type === 'submit' ? { ...event, data: event.data.replace(' composed', '') } : event));
			const click = (control: Locator) => control.click();
			await operate(page, '#native', '#native-operate', click);
			const native = await readForm(types.filter((type) => events[type]));
			expect(native.map(({ type }) => type)).toContain(type);
			await operate(page, '#host', '#operate >> button', click);
			expect(await readForm(types)).toEqual(native);
		});
	});

	[
		{ close: 'closeModal', open: 'openModal', tag: 'kol-dialog' },
		{ close: 'close', open: 'showModal', tag: 'kol-drawer' },
		{ close: 'closeModal', open: 'openModal', tag: 'kol-modal' },
	].forEach(({ close, open, tag }) => {
		test(`${tag} emits the state events of a native dialog`, async ({ page }) => {
			await mount(page, { component: `<${tag} _label="Label">Content</${tag}>`, native: '<dialog id="native">Content</dialog>' });
			const events = EVENT_MATRIX[tag];
			const types = MATRIX_EVENTS.filter((type) => !events[type] || STATE_EVENTS.includes(type));
			const openAndClose = async (id: string, open: string, close: () => Promise<void>) => {
				await record(page, id);
				await page.locator(id).evaluate((element, open) => (element as unknown as Record<string, () => void>)[open](), open);
				await page.waitForTimeout(400);
				await close();
				await page.waitForTimeout(400);
				// Browsers send `close` and the closing `toggle` in either order.
				const events = await readComparable(page, types);
				const closing = events.splice(-2).sort((a, b) => a.type.localeCompare(b.type));
				return [...events, ...closing];
			};
			const call = (id: string, close: string) => () =>
				page.locator(id).evaluate((element, close) => (element as unknown as Record<string, () => void>)[close](), close);
			const pressEscape = () => page.keyboard.press('Escape');

			expect
				.soft(await openAndClose('#host', open, call('#host', close)), 'method')
				.toEqual(await openAndClose('#native', 'showModal', call('#native', 'close')));
			const native = await openAndClose('#native', 'showModal', pressEscape);
			expect(native.map(({ type }) => type)).toContain('cancel');
			expect.soft(await openAndClose('#host', open, pressEscape), 'Escape').toEqual(native);
		});
	});
});
