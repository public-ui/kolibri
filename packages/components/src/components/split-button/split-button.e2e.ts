import { expect } from '@playwright/test';
import { test } from '@stencil/playwright';

test.describe('kol-split-button', () => {
	test('should display toggle popover when the secondary button is clicked', async ({ page }) => {
		await page.setContent(` <kol-split-button _label="Sample Button">Dropdown contents</kol-split-button> `);
		const splitButton = page.locator('kol-split-button ');

		const secondaryButton = splitButton.locator('.kol-split-button__secondary-button');
		const popover = splitButton.locator('.kol-popover');

		await expect(popover).not.toBeVisible();
		await secondaryButton.click();
		await expect(popover).toBeVisible();
		await secondaryButton.click();
		await expect(popover).not.toBeVisible();
	});

	test('should focus the secondary button after closing the popover from inside', async ({ page }) => {
		await page.setContent(`<kol-split-button _label="Sample Button"><button id="close">Close</button></kol-split-button>`);
		const splitButton = page.locator('kol-split-button');

		const secondaryButton = splitButton.locator('.kol-split-button__secondary-button');
		const popover = splitButton.locator('.kol-popover');

		await secondaryButton.click();
		await expect(popover).toBeVisible();
		await splitButton.locator('#close').focus();
		await splitButton.evaluate((el: HTMLKolSplitButtonElement) => el.closePopup());
		await expect(popover).not.toBeVisible();

		// Without the focus restoration the active element falls back to the body.
		const focused = await page.evaluate(() => document.activeElement?.tagName ?? '');
		expect(focused).toBe('KOL-SPLIT-BUTTON');
	});

	test('should return focus to the secondary button when Escape closes focused popover content', async ({ page }) => {
		await page.setContent(`
			<kol-split-button _label="Sample Button">
				<a href="#help">Help</a>
			</kol-split-button>
		`);

		const secondaryButton = page.locator('.kol-split-button__secondary-button button');
		const popover = page.locator('.kol-popover');

		await secondaryButton.focus();
		await page.keyboard.press('Enter');
		await expect(popover).toBeVisible();
		await page.keyboard.press('Tab');
		await expect(page.getByRole('link', { name: 'Help' })).toBeFocused();

		await page.keyboard.press('Escape');
		await expect(popover).not.toBeVisible();
		await expect(secondaryButton).toBeFocused();
	});

	test.describe('click() method', () => {
		test('should activate primary button when click() method is called', async ({ page }) => {
			await page.setContent('<kol-split-button _label="Primary Action">Dropdown contents</kol-split-button>');
			const kolSplitButton = page.locator('kol-split-button');

			const callbackPromise = kolSplitButton.evaluate((element: HTMLKolSplitButtonElement) => {
				return new Promise<number>((resolve) => {
					let clickCount = 0;
					const splitButtonElement = element as HTMLKolSplitButtonElement & { _on?: { onClick?: () => void } };
					splitButtonElement._on = {
						onClick: () => {
							clickCount++;
							resolve(clickCount);
						},
					};
				});
			});
			await page.waitForChanges();

			await kolSplitButton.evaluate(async (el: HTMLKolSplitButtonElement) => await el.click());
			await expect(callbackPromise).resolves.toBe(1);
		});

		test('should not trigger secondary button action on primary click()', async ({ page }) => {
			await page.setContent('<kol-split-button _label="Primary Action">Dropdown contents</kol-split-button>');
			const kolSplitButton = page.locator('kol-split-button');

			await kolSplitButton.evaluate((element: HTMLKolSplitButtonElement) => {
				(window as unknown as Record<string, string | null>).actionType = null;
				const splitButtonElement = element as HTMLKolSplitButtonElement & { _on?: { onClick?: () => void } };
				splitButtonElement._on = {
					onClick: () => {
						(window as unknown as Record<string, string | null>).actionType = 'primary';
					},
				};
			});
			await page.waitForChanges();

			await kolSplitButton.evaluate(async (el: HTMLKolSplitButtonElement) => await el.click());
			const action = await page.evaluate(() => (window as unknown as Record<string, string | null>).actionType);
			expect(action).toBe('primary');
		});
	});
});
