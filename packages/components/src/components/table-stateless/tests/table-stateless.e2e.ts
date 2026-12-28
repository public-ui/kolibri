import { expect } from '@playwright/test';
import { test } from '@stencil/playwright';

import type { KoliBriTableSelection, KoliBriTableSelectionKeys, SortEventPayload, TableHeaderCellsPropType } from '../../../schema';

const DATA = [{ id: '1001' }, { id: '1002' }, { id: '1003' }, { id: '1004' }];
const HEADERS: TableHeaderCellsPropType = {
	horizontal: [[{ key: 'id', label: 'ID', sortDirection: 'ASC', width: 160 }]],
};

type Data = (typeof DATA)[0];

test.describe('kol-table-stateless', () => {
	test.beforeEach(async ({ page }) => {
		await page.setContent(`<kol-table-stateless
					_label="Table Stateless"
					_headers='${JSON.stringify(HEADERS)}'
					_data='${JSON.stringify(DATA)}'
				/>`);
		await page.locator('kol-table-stateless').evaluate((element: HTMLKolTableStatelessElement) => {
			element._selection = {
				label: (row) => `Selection for ${(row as Data).id}`,
				selectedKeys: [],
			};
		});
		await page.waitForChanges();
	});

	test.describe('Callbacks', () => {
		test('it calls the onSelectionChange callback when the selection changes', async ({ page }) => {
			const kolTableStateless = page.locator('kol-table-stateless');
			const callbackPromise = kolTableStateless.evaluate((element: HTMLKolTableStatelessElement) => {
				return new Promise<KoliBriTableSelectionKeys>((resolve) => {
					element._on = {
						onSelectionChange: (_event: Event, selection: KoliBriTableSelectionKeys) => {
							resolve(selection);
						},
					};
				});
			});
			await kolTableStateless.getByLabel(`Selection for ${DATA[0].id}`).check();

			await expect(callbackPromise).resolves.toEqual([DATA[0].id]);
		});

		test('it calls the onSort callback when the ID column header is clicked', async ({ page }) => {
			const kolTableStateless = page.locator('kol-table-stateless');
			const callbackPromise = kolTableStateless.evaluate((element: HTMLKolTableStatelessElement) => {
				return new Promise<SortEventPayload>((resolve) => {
					element._on = {
						onSort: (_event: Event, sortEvent: SortEventPayload) => {
							resolve(sortEvent);
						},
					};
				});
			});
			await kolTableStateless.getByRole('button', { name: 'ID' }).click();

			await expect(callbackPromise).resolves.toEqual({
				key: 'id',
				currentSortDirection: 'ASC',
			});
		});
	});

	test.describe('DOM events', () => {
		test('it emits selectionchange when the selection changes', async ({ page }) => {
			const kolTableStateless = page.locator('kol-table-stateless');
			const eventPromise = kolTableStateless.evaluate((element: HTMLKolTableStatelessElement) => {
				return new Promise<KoliBriTableSelectionKeys>((resolve) => {
					element.addEventListener('selectionchange', (event: Event) => {
						resolve((event as CustomEvent<KoliBriTableSelectionKeys>).detail);
					});
				});
			});
			await kolTableStateless.getByLabel(`Selection for ${DATA[0].id}`).check();

			await expect(eventPromise).resolves.toEqual([DATA[0].id]);
		});

		test('it emits sort when the ID column header is clicked', async ({ page }) => {
			const kolTableStateless = page.locator('kol-table-stateless');
			const eventPromise = kolTableStateless.evaluate((element: HTMLKolTableStatelessElement) => {
				return new Promise<SortEventPayload>((resolve) => {
					element.addEventListener('sort', (event: Event) => {
						resolve((event as CustomEvent<SortEventPayload>).detail);
					});
				});
			});
			await kolTableStateless.getByRole('button', { name: 'ID' }).click();

			await expect(eventPromise).resolves.toEqual({
				key: 'id',
				currentSortDirection: 'ASC',
			});
		});
	});

	test.describe('Selection', () => {
		test.beforeEach(async ({ page }) => {
			await page.setContent(`<kol-table-stateless
						_label="Table Stateless with selection"
						_headers='${JSON.stringify(HEADERS)}'
						_data='${JSON.stringify(DATA)}'
					/>`);
			await page.locator('kol-table-stateless').evaluate((element: HTMLKolTableStatelessElement) => {
				element._selection = {
					label: (row) => `Selection for ${(row as Data).id}`,
					selectedKeys: ['1003'],
					disabledKeys: ['1002', '1003'],
				} as KoliBriTableSelection;
			});
			await page.waitForChanges();
		});

		test('it allows selecting individual rows', async ({ page }) => {
			const kolTableStateless = page.locator('kol-table-stateless');
			const callbackPromise = kolTableStateless.evaluate((element: HTMLKolTableStatelessElement) => {
				return new Promise<KoliBriTableSelectionKeys>((resolve) => {
					element._on = {
						onSelectionChange: (_event: Event, selection: KoliBriTableSelectionKeys) => {
							resolve(selection);
						},
					};
				});
			});
			await kolTableStateless.getByLabel(`Selection for ${DATA[0].id}`).check();

			await expect(callbackPromise).resolves.toEqual([DATA[2].id, DATA[0].id]);
		});

		test('it shows the name of a selection input as tooltip on focus', async ({ page }) => {
			const kolTableStateless = page.locator('kol-table-stateless');
			const cell = kolTableStateless.locator('td.kol-table__cell--selection').first();

			await cell.getByLabel(`Selection for ${DATA[0].id}`).focus();

			await expect.poll(() => cell.locator('.kol-tooltip__floating').evaluate((element) => element.classList.contains('show'))).toBe(true);
			await expect(cell.locator('.kol-tooltip__floating')).toContainText(`Selection for ${DATA[0].id}`);
		});

		test('it prevents selecting disabled rows', async ({ page }) => {
			const kolTableStateless = page.locator('kol-table-stateless');
			const disabledCheckbox = kolTableStateless.getByLabel(`Selection for ${DATA[1].id}`);
			await disabledCheckbox.click({ force: true });
			await expect(disabledCheckbox).toBeDisabled();
			await expect(disabledCheckbox).not.toBeChecked();
		});

		test('it allows selecting all enabled rows', async ({ page }) => {
			const kolTableStateless = page.locator('kol-table-stateless');
			const callbackPromise = kolTableStateless.evaluate((element: HTMLKolTableStatelessElement) => {
				return new Promise<KoliBriTableSelectionKeys>((resolve) => {
					element._on = {
						onSelectionChange: (_event: Event, selection: KoliBriTableSelectionKeys) => {
							resolve(selection);
						},
					};
				});
			});
			await kolTableStateless.locator('.kol-table__head .kol-table__selection-input--checkbox').check();

			await expect(callbackPromise).resolves.toEqual([DATA[2].id, DATA[0].id, DATA[3].id]);
		});

		test('it allows deselecting all enabled rows', async ({ page }) => {
			const kolTableStateless = page.locator('kol-table-stateless');
			await kolTableStateless.evaluate((element: HTMLKolTableStatelessElement) => {
				const currentSelection = element._selection as KoliBriTableSelection;
				element._selection = {
					...currentSelection,
					selectedKeys: ['1001', '1003', '1004'], // Pre-select both enabled and disabled keys
				};
			});
			await page.waitForChanges();

			const callbackPromise = kolTableStateless.evaluate((element: HTMLKolTableStatelessElement) => {
				return new Promise<KoliBriTableSelectionKeys>((resolve) => {
					element._on = {
						onSelectionChange: (_event: Event, selection: KoliBriTableSelectionKeys) => {
							resolve(selection);
						},
					};
				});
			});
			await kolTableStateless.locator('.kol-table__head .kol-table__selection-input--checkbox').uncheck({ force: true }); // need to use force because kol-icon is intercepting the click

			await expect(callbackPromise).resolves.toEqual(['1003']); // Should only keep the disabled key
		});

		test('it shows indeterminate state when some rows are selected', async ({ page }) => {
			const kolTableStateless = page.locator('kol-table-stateless');
			await kolTableStateless.evaluate((element: HTMLKolTableStatelessElement) => {
				const currentSelection = element._selection as KoliBriTableSelection;
				element._selection = {
					...currentSelection,
					selectedKeys: ['1003', '1001'],
				};
			});
			await page.waitForChanges();

			const selectAllCheckbox = kolTableStateless.locator('.kol-table__head .kol-table__selection-input--checkbox');
			await expect(selectAllCheckbox).toHaveJSProperty('indeterminate', true);
		});

		test('it handles single selection mode correctly', async ({ page }) => {
			const kolTableStateless = page.locator('kol-table-stateless');
			await kolTableStateless.evaluate((element: HTMLKolTableStatelessElement) => {
				const currentSelection = element._selection as KoliBriTableSelection;
				element._selection = {
					...currentSelection,
					multiple: false,
				};
			});
			await page.waitForChanges();

			const callbackPromise = kolTableStateless.evaluate((element: HTMLKolTableStatelessElement) => {
				return new Promise<KoliBriTableSelectionKeys>((resolve) => {
					element._on = {
						onSelectionChange: (_event: Event, selection: KoliBriTableSelectionKeys) => {
							resolve(selection);
						},
					};
				});
			});
			await kolTableStateless.getByLabel(`Selection for ${DATA[0].id}`).check();

			await expect(callbackPromise).resolves.toEqual([DATA[0].id]);
		});
	});

	test('hides internal caption and removes aria-labelledby when external target is found', async ({ page }) => {
		await page.locator('body').evaluate((body: HTMLBodyElement) => {
			const external = document.createElement('span');
			external.id = 'external-caption';
			external.textContent = 'External Caption';
			body.prepend(external);
		});
		await page.locator('kol-table-stateless').evaluate((el: HTMLKolTableStatelessElement) => {
			(el as unknown as { _ariaLabelledby: string })._ariaLabelledby = 'external-caption';
			el._label = 'Internal Fallback';
		});
		await page.waitForChanges();
		const table = page.locator('kol-table-stateless').locator('table');
		// External element resolved — the table must no longer point to its internal caption.
		await expect(table).not.toHaveAttribute('aria-labelledby', 'caption');
		// Stateless table does not expose an internal caption when external labelling is active.
		await expect(table.locator('caption')).toHaveCount(0);
	});

	test('renders internal caption when external target is missing', async ({ page }) => {
		await page.locator('kol-table-stateless').evaluate((el: HTMLKolTableStatelessElement) => {
			(el as unknown as { _ariaLabelledby: string })._ariaLabelledby = 'missing';
			el._label = 'Internal';
		});
		await page.waitForChanges();
		const table = page.locator('kol-table-stateless').locator('table');
		// No external element found — fall back to internal caption.
		await expect(table).toHaveAttribute('aria-labelledby', 'caption');
		await expect(table.locator('caption')).toHaveText('Internal');
	});

	test('releases the external label references when _ariaLabelledby is emptied or set to a missing ID', async ({ page }) => {
		await page.locator('body').evaluate((body: HTMLBodyElement) => {
			const external = document.createElement('span');
			external.id = 'external-caption';
			external.textContent = 'External Caption';
			body.prepend(external);
		});
		const kolTableStateless = page.locator('kol-table-stateless');
		const table = kolTableStateless.locator('table');
		const setAriaLabelledby = (value: string) =>
			kolTableStateless.evaluate((el: HTMLKolTableStatelessElement, nextValue: string) => {
				(el as unknown as { _ariaLabelledby: string })._ariaLabelledby = nextValue;
			}, value);
		const externalStillReferenced = () =>
			table.evaluate((element) => {
				const refs = (element as unknown as { ariaLabelledByElements?: (Element | null)[] | null }).ariaLabelledByElements;
				return refs?.some((ref) => ref instanceof HTMLElement && ref.id === 'external-caption') ?? false;
			});
		await kolTableStateless.evaluate((el: HTMLKolTableStatelessElement) => {
			el._label = 'Internal Fallback';
		});
		await setAriaLabelledby('external-caption');
		await page.waitForChanges();
		await expect(table).not.toHaveAttribute('aria-labelledby', 'caption');

		// Explicit element references win over the aria-labelledby content attribute: pointing
		// _ariaLabelledby at an ID without an element or emptying it must release them, so the
		// caption fallback names the table again.
		for (const value of ['does-not-exist', '']) {
			await setAriaLabelledby(value);
			await page.waitForChanges();
			await expect(table).toHaveAttribute('aria-labelledby', 'caption');
			await expect(table.locator('caption')).toHaveText('Internal Fallback');
			expect(await externalStillReferenced()).toBe(false);
		}
	});

	test.describe('Keyboard access to the scroll container', () => {
		test('it keeps the caption out of the tab order when nothing overflows', async ({ page }) => {
			await expect(page.locator('kol-table-stateless').locator('caption')).not.toHaveAttribute('tabindex');
		});

		const limitScrollContainerHeight = (element: HTMLKolTableStatelessElement) => {
			const styleSheet = new CSSStyleSheet();
			styleSheet.replaceSync('.kol-table__scroll-container { max-height: 60px; overflow: auto; }');
			element.shadowRoot?.adoptedStyleSheets.push(styleSheet);
		};

		test('it makes the caption focusable when the table overflows only vertically', async ({ page }) => {
			const kolTableStateless = page.locator('kol-table-stateless');
			await kolTableStateless.evaluate(limitScrollContainerHeight);

			const scrollContainer = kolTableStateless.locator('.kol-table__scroll-container');
			await expect(kolTableStateless.locator('caption')).toHaveAttribute('tabindex', '0');
			await expect(scrollContainer).toHaveAttribute('tabindex', '-1');
			expect(await scrollContainer.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
		});

		test('it makes the scroll container focusable when the table overflows only vertically and is labelled externally', async ({ page }) => {
			await page.locator('body').evaluate((body: HTMLBodyElement) => {
				const external = document.createElement('span');
				external.id = 'external-caption';
				external.textContent = 'External Caption';
				body.prepend(external);
			});
			const kolTableStateless = page.locator('kol-table-stateless');
			await kolTableStateless.evaluate((element: HTMLKolTableStatelessElement) => {
				(element as unknown as { _ariaLabelledby: string })._ariaLabelledby = 'external-caption';
			});
			await kolTableStateless.evaluate(limitScrollContainerHeight);

			await expect(kolTableStateless.locator('.kol-table__scroll-container')).toHaveAttribute('tabindex', '0');
		});

		test('it makes the caption focusable when the table overflows only horizontally', async ({ page }) => {
			const kolTableStateless = page.locator('kol-table-stateless');
			await kolTableStateless.evaluate((element: HTMLKolTableStatelessElement) => {
				element.style.width = '100px';
			});

			const scrollContainer = kolTableStateless.locator('.kol-table__scroll-container');
			await expect(kolTableStateless.locator('caption')).toHaveAttribute('tabindex', '0');
			expect(await scrollContainer.evaluate((element) => element.scrollHeight <= element.clientHeight)).toBe(true);
		});

		test('it keeps the caption out of the tab order when the vertical overflow is clipped', async ({ page }) => {
			const kolTableStateless = page.locator('kol-table-stateless');
			const scrollContainer = kolTableStateless.locator('.kol-table__scroll-container');
			await kolTableStateless.evaluate((element: HTMLKolTableStatelessElement) => {
				const styleSheet = new CSSStyleSheet();
				styleSheet.replaceSync('.kol-table__scroll-container { max-height: 60px; }');
				element.shadowRoot?.adoptedStyleSheets.push(styleSheet);
			});

			// The measurement runs in a ResizeObserver callback; two frames let it and the re-render settle.
			await expect.poll(() => scrollContainer.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
			await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
			await page.waitForChanges();

			expect(await scrollContainer.evaluate((element) => getComputedStyle(element).overflowY)).toBe('hidden');
			await expect(kolTableStateless.locator('caption')).not.toHaveAttribute('tabindex');
		});
	});
});

test.describe('kol-table-stateless with deprecated _header-cells prop', () => {
	test.beforeEach(async ({ page }) => {
		await page.setContent(`<kol-table-stateless
					_label="Table Stateless"
					_header-cells='${JSON.stringify(HEADERS)}'
					_data='${JSON.stringify(DATA)}'
				/>`);
		await page.waitForChanges();
	});

	test('still renders headers and data via the deprecated _header-cells attribute', async ({ page }) => {
		const kolTableStateless = page.locator('kol-table-stateless');
		await expect(kolTableStateless.getByRole('button', { name: 'ID' })).toBeVisible();
		await expect(kolTableStateless.getByText(DATA[0].id)).toBeVisible();
	});
});
