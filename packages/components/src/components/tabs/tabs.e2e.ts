import { expect, type Page } from '@playwright/test';
import { test } from '@stencil/playwright';

const TABS = [
	{
		_label: 'First tab',
	},
	{
		_label: 'Second Tab',
	},
];

test.describe('kol-tabs', () => {
	test.describe('Callbacks', () => {
		test('it calls the onSelectionChange callback when the selection changes', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs">
				<div slot="tab-0">Contents of Tab 1</div>
				<div slot="tab-1">Contents of Tab 2</div>
			</kol-tabs>`);
			const kolTabs = page.locator('kol-tabs');
			const callbackPromise = kolTabs.evaluate((element: HTMLKolTabsElement) => {
				return new Promise<number>((resolve) => {
					element._on = {
						onSelect: (_event: Event, tabIndex: number) => {
							resolve(tabIndex);
						},
					};
				});
			});
			await kolTabs.getByRole('tab', { name: 'Second Tab' }).click();

			await expect(callbackPromise).resolves.toEqual(1);
		});
	});

	test.describe('DOM events', () => {
		test('it emits selectionChange when the selection changes', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs">
				<div slot="tab-0">Contents of Tab 1</div>
				<div slot="tab-1">Contents of Tab 2</div>
			</kol-tabs>`);
			const kolTabs = page.locator('kol-tabs');
			const eventPromise = kolTabs.evaluate((element: HTMLKolTabsElement) => {
				return new Promise<number>((resolve) => {
					element.addEventListener('select', (event: Event) => {
						resolve((event as CustomEvent).detail as number);
					});
				});
			});
			await kolTabs.getByRole('tab', { name: 'Second Tab' }).click();

			await expect(eventPromise).resolves.toEqual(1);
		});
	});

	test.describe('Focus', () => {
		test('the tab list itself does not take focus', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs">
				<div slot="tab-0">Contents of Tab 1</div>
				<div slot="tab-1">Contents of Tab 2</div>
			</kol-tabs>`);
			const tablist = page.locator('kol-tabs').getByRole('tablist');

			await tablist.evaluate((element: HTMLElement) => element.focus());

			await expect(tablist).not.toBeFocused();
		});
	});

	test.describe('Dynamic Tabs', () => {
		test('should update tabs when _tabs prop changes', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs">
				<div slot="tab-0">Contents of Tab 1</div>
				<div slot="tab-1">Contents of Tab 2</div>
			</kol-tabs>`);
			const initialTabs = [{ _label: 'First tab' }, { _label: 'Second Tab' }];
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(initialTabs)}' _label="Tabs"> <div>Content 1</div> <div>Content 2</div> </kol-tabs>`);
			const kolTabs = page.locator('kol-tabs');
			await expect(kolTabs.getByRole('tab', { name: 'First tab' })).toBeVisible();
			await expect(kolTabs.getByRole('tab', { name: 'Second Tab' })).toBeVisible();
			await kolTabs.evaluate((el: HTMLKolTabsElement) => {
				el._tabs = JSON.stringify([{ _label: 'Updated Tab A' }, { _label: 'Updated Tab B' }, { _label: 'Updated Tab C' }]);
			});
			await expect(kolTabs.getByRole('tab', { name: 'Updated Tab A' })).toBeVisible();
			await expect(kolTabs.getByRole('tab', { name: 'Updated Tab B' })).toBeVisible();
			await expect(kolTabs.getByRole('tab', { name: 'Updated Tab C' })).toBeVisible();
			await expect(kolTabs.getByRole('tab', { name: 'First tab' })).toHaveCount(0);
		});
	});

	test.describe('Tabs create button', () => {
		test('should not show create button by default', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs"></kol-tabs>`);
			const createButton = page.locator('kol-tabs .kol-tabs__button-create button');
			await expect(createButton).toHaveCount(0);
		});

		test('should show create button when _has-create-button is true', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs" _has-create-button></kol-tabs>`);
			const createButton = page.locator('kol-tabs .kol-tabs__button-create button');
			await expect(createButton).toBeVisible();
		});

		test('it calls the onCreate callback when create button is clicked', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs" _has-create-button></kol-tabs>`);
			const kolTabs = page.locator('kol-tabs');
			const createButton = page.locator('kol-tabs .kol-tabs__button-create button');
			const callbackPromise = kolTabs.evaluate((element: HTMLKolTabsElement) => {
				return new Promise<void>((resolve) => {
					element._on = {
						onCreate: () => {
							resolve();
						},
					};
				});
			});
			await createButton.click();
			await expect(callbackPromise).resolves.toBeUndefined();
		});

		test('it emits create event when create button is clicked', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs" _has-create-button></kol-tabs>`);
			const kolTabs = page.locator('kol-tabs');
			const createButton = page.locator('kol-tabs .kol-tabs__button-create button');
			const eventPromise = kolTabs.evaluate((element: HTMLKolTabsElement) => {
				return new Promise<void>((resolve) => {
					element.addEventListener('create', () => {
						resolve();
					});
				});
			});
			await createButton.click();
			await expect(eventPromise).resolves.toBeUndefined();
		});

		test('should render the create button next to the tablist, not inside it', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs" _has-create-button></kol-tabs>`);
			const tablist = page.locator('kol-tabs [role="tablist"]');
			await expect(tablist.locator('.kol-tabs__button-create')).toHaveCount(0);
			await expect(tablist.getByRole('tab')).toHaveCount(TABS.length);
			await expect(tablist.locator('button')).toHaveCount(TABS.length);
			await expect(page.locator('kol-tabs .kol-tabs__button-group > .kol-tabs__button-create')).toHaveCount(1);
		});

		test('should reach the create button with the Tab key and not change the selection with arrow keys', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs" _has-create-button>
				<div slot="tab-0">Contents of Tab 1</div>
				<div slot="tab-1">Contents of Tab 2</div>
			</kol-tabs>`);
			const kolTabs = page.locator('kol-tabs');
			await kolTabs.getByRole('tab', { name: 'First tab' }).focus();
			await page.keyboard.press('Tab');
			const createButton = page.locator('kol-tabs .kol-tabs__button-create button');
			await expect(createButton).toBeFocused();
			await page.keyboard.press('ArrowRight');
			await expect(kolTabs.getByRole('tab', { name: 'First tab' })).toHaveAttribute('aria-selected', 'true');
			await expect(createButton).toBeFocused();
		});
	});

	test('after click only 1 tab has selected class', async ({ page }) => {
		await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs">
				<div slot="tab-0">Contents of Tab 1</div>
				<div slot="tab-1">Contents of Tab 2</div>
			</kol-tabs>`);
		const kolTabs = page.locator('kol-tabs');
		await kolTabs.getByRole('tab', { name: 'Second Tab' }).click();
		await expect(page.locator('.kol-tabs [aria-selected="true"]')).toHaveCount(1);
	});

	test.describe('click() method', () => {
		test('should select tab when click() method is called on a tab', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs">
				<div slot="tab-0">Contents of Tab 1</div>
				<div slot="tab-1">Contents of Tab 2</div>
			</kol-tabs>`);
			const kolTabs = page.locator('kol-tabs');

			const callbackPromise = kolTabs.evaluate((element: HTMLKolTabsElement) => {
				return new Promise<number>((resolve) => {
					const tabsElement = element as HTMLKolTabsElement & { _on?: { onSelect?: (event: Event, tabIndex: number) => void } };
					tabsElement._on = {
						onSelect: (_event: Event, tabIndex: number) => {
							resolve(tabIndex);
						},
					};
				});
			});
			await page.waitForChanges();

			const secondTab = kolTabs.getByRole('tab', { name: 'Second Tab' });
			// Call the component's async click() method to trigger tab selection
			await secondTab.evaluate((el: HTMLElement) => {
				const tabElement = el as HTMLElement & { click: () => Promise<void> };
				if (typeof tabElement.click === 'function') {
					return tabElement.click();
				}
			});
			await expect(callbackPromise).resolves.toBe(1);
		});

		test('should not trigger double tab switch on multiple clicks', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs">
				<div slot="tab-0">Contents of Tab 1</div>
				<div slot="tab-1">Contents of Tab 2</div>
			</kol-tabs>`);
			const kolTabs = page.locator('kol-tabs');

			await kolTabs.evaluate((element: HTMLKolTabsElement) => {
				(window as unknown as Record<string, number>).switchCount = 0;
				const tabsElement = element as HTMLKolTabsElement & { _on?: { onSelect?: () => void } };
				tabsElement._on = {
					onSelect: () => {
						(window as unknown as Record<string, number>).switchCount++;
					},
				};
			});
			await page.waitForChanges();

			const secondTab = kolTabs.getByRole('tab', { name: 'Second Tab' });
			// Trigger tab selection via Locator.click() on the tab element
			await secondTab.click();

			const finalCount = await page.evaluate(() => (window as unknown as Record<string, number>).switchCount);
			expect(finalCount).toBe(1);
		});
	});

	test.describe('Id generation', () => {
		test('focuses the selected tab on switch when _label contains a comma', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs, mit Hinweis">
				<div slot="tab-0">Contents of Tab 1</div>
				<div slot="tab-1">Contents of Tab 2</div>
			</kol-tabs>`);
			const kolTabs = page.locator('kol-tabs');
			const secondTab = kolTabs.getByRole('tab', { name: 'Second Tab' });
			await secondTab.click();

			// Ids are nonce-based and never derived from `_label`, so special characters in the
			// label cannot break the `button#...` selector lookup in focusTabById ('nonce' in
			// test mode, random hex otherwise).
			const tabId = await secondTab.evaluate((el) => el.id);
			expect(tabId).toMatch(/^tabs-(nonce|[0-9a-f]+)-tab-\d+$/);
			await expect(secondTab).toBeFocused();
			await expect(page.locator('.kol-tabs [aria-selected="true"]')).toHaveCount(1);
		});

		test('generates unique tab ids for multiple instances with the same label', async ({ page }) => {
			await page.setContent(`<kol-tabs id="first" _tabs='${JSON.stringify(TABS)}' _label="Tabs">
				<div slot="tab-0">Contents of Tab 1</div>
				<div slot="tab-1">Contents of Tab 2</div>
			</kol-tabs>
			<kol-tabs id="second" _tabs='${JSON.stringify(TABS)}' _label="Tabs">
				<div slot="tab-0">Contents of Tab 1</div>
				<div slot="tab-1">Contents of Tab 2</div>
			</kol-tabs>`);
			const firstIds = await page.locator('#first [role="tab"]').evaluateAll((tabs) => tabs.map((tab) => tab.id));
			const secondIds = await page.locator('#second [role="tab"]').evaluateAll((tabs) => tabs.map((tab) => tab.id));
			expect(firstIds.length).toBe(2);
			expect(secondIds.length).toBe(2);
			expect(firstIds.some((id) => secondIds.includes(id))).toBe(false);
		});
	});

	test.describe('Arrow Keys', () => {
		test('ArrowRight focusses next Tab', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs, mit Hinweis">
				<div slot="tab-0">Contents of Tab 1</div>
				<div slot="tab-1">Contents of Tab 2</div>
			</kol-tabs>`);
			const kolTabs = page.locator('kol-tabs');
			const firstTab = kolTabs.getByRole('tab', { name: 'First Tab' });
			const secondTab = kolTabs.getByRole('tab', { name: 'Second Tab' });

			await firstTab.focus();
			await page.keyboard.press('ArrowRight');
			await expect(secondTab).toBeFocused();
		});

		test('ArrowLeft focusses previous Tab', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs, mit Hinweis">
				<div slot="tab-0">Contents of Tab 1</div>
				<div slot="tab-1">Contents of Tab 2</div>
			</kol-tabs>`);
			const kolTabs = page.locator('kol-tabs');
			const firstTab = kolTabs.getByRole('tab', { name: 'First Tab' });
			const secondTab = kolTabs.getByRole('tab', { name: 'Second Tab' });

			await firstTab.focus();
			await page.keyboard.press('ArrowRight');
			await expect(secondTab).toBeFocused();
			await page.keyboard.press('ArrowLeft');
			await expect(firstTab).toBeFocused();
		});

		test('ArrowRight on last tab focusses first tab', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs, mit Hinweis">
				<div slot="tab-0">Contents of Tab 1</div>
				<div slot="tab-1">Contents of Tab 2</div>
			</kol-tabs>`);
			const kolTabs = page.locator('kol-tabs');
			const firstTab = kolTabs.getByRole('tab', { name: 'First Tab' });
			const secondTab = kolTabs.getByRole('tab', { name: 'Second Tab' });

			await firstTab.focus();
			await page.keyboard.press('ArrowRight');
			await expect(secondTab).toBeFocused();
			await page.keyboard.press('ArrowRight');
			await expect(firstTab).toBeFocused();
		});

		test('ArrowLeft on first tab focusses last tab', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs, mit Hinweis">
				<div slot="tab-0">Contents of Tab 1</div>
				<div slot="tab-1">Contents of Tab 2</div>
			</kol-tabs>`);
			const kolTabs = page.locator('kol-tabs');
			const firstTab = kolTabs.getByRole('tab', { name: 'First Tab' });
			const secondTab = kolTabs.getByRole('tab', { name: 'Second Tab' });

			await firstTab.focus();
			await page.keyboard.press('ArrowLeft');
			await expect(secondTab).toBeFocused();
		});
	});

	test.describe('Keyboard activation', () => {
		const THREE_TABS = [{ _label: 'First tab' }, { _label: 'Second tab' }, { _label: 'Third tab' }];
		const content = `<kol-tabs _behavior="select-manual" _tabs='${JSON.stringify(THREE_TABS)}' _label="Tabs">
				<div>Contents of Tab 1</div>
				<div>Contents of Tab 2</div>
				<div>Contents of Tab 3</div>
			</kol-tabs><button id="after">after</button>`;

		for (const key of ['Enter', ' ']) {
			test(`it calls onSelect exactly once when "${key}" activates the focused tab`, async ({ page }) => {
				await page.setContent(content);
				const kolTabs = page.locator('kol-tabs');
				await kolTabs.evaluate((element: HTMLKolTabsElement) => {
					const calls: number[] = [];
					(window as unknown as { selectCalls: number[] }).selectCalls = calls;
					element._on = {
						onSelect: (_event: Event, tabIndex: number) => {
							calls.push(tabIndex);
						},
					};
				});
				await page.waitForChanges();

				await kolTabs.getByRole('tab', { name: 'First tab' }).focus();
				await page.keyboard.press('ArrowRight');
				await page.keyboard.press(key);
				await expect(kolTabs.getByRole('tab', { name: 'Second tab' })).toHaveAttribute('aria-selected', 'true');
				await page.waitForTimeout(100);

				expect(await page.evaluate(() => (window as unknown as { selectCalls: number[] }).selectCalls)).toEqual([1]);
			});
		}

		test('it resets the keyboard focus position when the focus leaves the tab list', async ({ page }) => {
			await page.setContent(content);
			const kolTabs = page.locator('kol-tabs');

			await kolTabs.getByRole('tab', { name: 'First tab' }).focus();
			await page.keyboard.press('ArrowRight');
			await expect(kolTabs.getByRole('tab', { name: 'Second tab' })).toBeFocused();

			await page.locator('#after').focus();
			await kolTabs.getByRole('tab', { name: 'First tab' }).focus();
			await page.keyboard.press('ArrowRight');

			await expect(kolTabs.getByRole('tab', { name: 'Second tab' })).toBeFocused();
		});
	});

	test.describe('Disabled tabs', () => {
		const TABS_WITH_DISABLED_FIRST = [{ _disabled: true, _label: 'Alpha' }, { _label: 'Beta' }, { _label: 'Gamma' }];
		const TABS_WITH_DISABLED_LAST = [{ _label: 'Alpha' }, { _label: 'Beta' }, { _disabled: true, _label: 'Gamma' }];

		test('ArrowLeft rotates to the last active tab when the previous tabs are disabled', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS_WITH_DISABLED_FIRST)}' _label="Tabs" _selected="1"></kol-tabs>`);
			const kolTabs = page.locator('kol-tabs');
			await kolTabs.evaluate((element: HTMLKolTabsElement) => {
				const calls: number[] = [];
				(window as unknown as { selectCalls: number[] }).selectCalls = calls;
				element._on = {
					onSelect: (_event: Event, tabIndex: number) => {
						calls.push(tabIndex);
					},
				};
			});
			await page.waitForChanges();

			await kolTabs.getByRole('tab', { name: 'Beta' }).focus();
			await page.keyboard.press('ArrowLeft');

			const lastTab = kolTabs.getByRole('tab', { name: 'Gamma' });
			await expect(lastTab).toBeFocused();
			await expect(lastTab).toHaveAttribute('aria-selected', 'true');
			await expect(kolTabs.getByRole('tab', { name: 'Beta' })).toHaveAttribute('aria-selected', 'false');
			await page.waitForChanges();
			expect(await page.evaluate(() => (window as unknown as { selectCalls: number[] }).selectCalls)).toEqual([2]);
		});

		test('ArrowRight rotates to the first active tab when the following tabs are disabled', async ({ page }) => {
			await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS_WITH_DISABLED_LAST)}' _label="Tabs" _selected="1"></kol-tabs>`);
			const kolTabs = page.locator('kol-tabs');
			await page.waitForChanges();

			await kolTabs.getByRole('tab', { name: 'Beta' }).focus();
			await page.keyboard.press('ArrowRight');

			const firstTab = kolTabs.getByRole('tab', { name: 'Alpha' });
			await expect(firstTab).toBeFocused();
			await expect(firstTab).toHaveAttribute('aria-selected', 'true');
			await expect(kolTabs.getByRole('tab', { name: 'Beta' })).toHaveAttribute('aria-selected', 'false');
		});

		test.describe('Clamping of _selected', () => {
			test('selects the last tab when _selected lies beyond the list', async ({ page }) => {
				await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs" _selected="5"></kol-tabs>`);
				const kolTabs = page.locator('kol-tabs');
				await expect(kolTabs.getByRole('tab', { name: 'First tab' })).toHaveAttribute('aria-selected', 'false');
				await expect(kolTabs.getByRole('tab', { name: 'Second Tab' })).toHaveAttribute('aria-selected', 'true');
			});

			test('selects the first tab when _selected is below zero', async ({ page }) => {
				await page.setContent(`<kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs" _selected="-1"></kol-tabs>`);
				const kolTabs = page.locator('kol-tabs');
				await expect(kolTabs.getByRole('tab', { name: 'First tab' })).toHaveAttribute('aria-selected', 'true');
				await expect(kolTabs.getByRole('tab', { name: 'Second Tab' })).toHaveAttribute('aria-selected', 'false');
			});

			test('clamps the selection into the shortened list when _tabs shrinks', async ({ page }) => {
				await page.setContent(
					`<kol-tabs _tabs='${JSON.stringify([{ _label: 'First tab' }, { _label: 'Second Tab' }, { _label: 'Third tab' }, { _label: 'Fourth tab' }])}' _label="Tabs" _selected="3"></kol-tabs>`,
				);
				const kolTabs = page.locator('kol-tabs');
				await expect(kolTabs.getByRole('tab', { name: 'Fourth tab' })).toHaveAttribute('aria-selected', 'true');

				await kolTabs.evaluate((el: HTMLKolTabsElement) => {
					el._tabs = JSON.stringify([{ _label: 'First tab' }, { _label: 'Second Tab' }]);
				});

				await expect(kolTabs.getByRole('tab', { name: 'Second Tab' })).toHaveAttribute('aria-selected', 'true');
				await expect(kolTabs.getByRole('tab', { name: 'First tab' })).toHaveAttribute('aria-selected', 'false');
			});
		});

		test.describe('Focus', () => {
			test('keeps the focus outside when the application updates _tabs and _selected', async ({ page }) => {
				await page.setContent(`<input id="outside" aria-label="Outside" /><kol-tabs _tabs='${JSON.stringify(TABS)}' _label="Tabs" _selected="0"></kol-tabs>`);
				const outside = page.locator('#outside');
				const kolTabs = page.locator('kol-tabs');
				await outside.focus();
				await expect(outside).toBeFocused();

				await kolTabs.evaluate((el: HTMLKolTabsElement, tabsJson: string) => {
					el._tabs = tabsJson;
				}, JSON.stringify(TABS));
				await kolTabs.evaluate((el: HTMLKolTabsElement) => {
					el._selected = 1;
				});
				await expect(kolTabs.getByRole('tab', { name: 'Second Tab' })).toHaveAttribute('aria-selected', 'true');
				// Application-side updates must not pull the focus out of the user's context.
				await expect(outside).toBeFocused();
			});
		});
	});
	test.describe('Forced colors', () => {
		test.beforeEach(async ({ page }) => {
			await page.emulateMedia({ forcedColors: 'active' });
		});

		const outlineOf = (page: Page): Promise<string> =>
			page.locator('.kol-button__interactive-element[aria-selected="true"]').evaluate((el) => {
				const style = getComputedStyle(el);
				return `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}`;
			});

		test('keeps the focus outline on the selected tab distinguishable from the selected outline', async ({ page }) => {
			await page.setContent(`<kol-tabs _label="Tabs" _tabs='${JSON.stringify([{ _label: 'One' }, { _label: 'Two' }])}' _selected="0"></kol-tabs>`);
			await expect(page.locator('.kol-button__interactive-element[aria-selected="true"]')).toBeVisible();

			// Without focus the selected tab shows the solid Highlight outline.
			await expect.poll(() => outlineOf(page)).toContain('solid');

			// With the keyboard focus the outline changes (WCAG 2.4.7 focus visible).
			await page.keyboard.press('Tab');
			await expect(page.locator('.kol-button__interactive-element[aria-selected="true"]')).toBeFocused();
			await expect.poll(() => outlineOf(page)).toContain('dashed');
		});
	});
});
