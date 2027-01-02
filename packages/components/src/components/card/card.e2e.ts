import { expect } from '@playwright/test';
import { test, type E2EPage } from '@stencil/playwright';

test.describe('kol-card', () => {
	test.describe('Callbacks', () => {
		test('should call "onClose" callback when the close button is clicked', async ({ page }) => {
			await page.setContent('<kol-card _label="Card" _has-closer />');
			const callbackPromise = page.locator('kol-card').evaluate(async (element: HTMLKolCardElement) => {
				return new Promise((resolve) => {
					element._on = {
						onClose: (_event: Event, value?: unknown) => {
							resolve(value);
						},
					};
				});
			});
			await page.waitForChanges();
			await page.locator('.kol-card__close-button button').click();
			await expect(callbackPromise).resolves.toBeUndefined();
		});
	});

	test.describe('DOM events', () => {
		test('should emit "close" when close button is clicked', async ({ page }) => {
			await page.setContent('<kol-card _label="Card" _has-closer />');
			const eventPromise = page.locator('kol-card').evaluate(async (element: HTMLKolCardElement) => {
				return new Promise((resolve) => {
					element.addEventListener('close', resolve);
				});
			});
			await page.waitForChanges();
			await page.locator('.kol-card__close-button button').click();
			await expect(eventPromise).resolves.toBeTruthy();
		});
	});

	test.describe('Link', () => {
		test('should close instead of following the link when the close button is clicked', async ({ page }) => {
			await page.setContent('<kol-card _label="Card" _has-closer _href="#target" />');
			const eventPromise = page.locator('kol-card').evaluate(async (element: HTMLKolCardElement) => {
				return new Promise((resolve) => {
					element.addEventListener('close', resolve);
				});
			});
			await page.waitForChanges();
			await page.locator('.kol-card__close-button button').click();
			await expect(eventPromise).resolves.toBeTruthy();
			expect(new URL(page.url()).hash).toBe('');
		});
	});

	// The card grid must neither propagate the content's min-content width (a percentage track or a
	// plain `1fr` would let a wide table overflow content-sized containers) nor grow with its content
	// in fixed-width containers. Both defects already shipped once (#11865, #12140).
	test.describe('Layout', () => {
		const WIDE_TABLE = '<table style="min-width: 500px"><tr><td>Cell</td></tr></table>';

		const minContentWidth = async (page: E2EPage) =>
			page.locator('kol-card').evaluate((element: HTMLElement) => {
				const previous = element.style.width;
				element.style.width = 'min-content';
				const width = element.getBoundingClientRect().width;
				element.style.width = previous;
				return width;
			});

		const cardAndArticleWidths = async (page: E2EPage) =>
			page.locator('kol-card').evaluate((element: HTMLElement) => ({
				card: element.getBoundingClientRect().width,
				article: element.shadowRoot!.querySelector('.kol-card')!.getBoundingClientRect().width,
			}));

		test('should shrink below the content width in content-sized containers', async ({ page }) => {
			await page.setContent(`<div style="display: grid"><kol-card _label="Card">${WIDE_TABLE}</kol-card></div>`);
			await page.waitForChanges();
			expect(await minContentWidth(page)).toBeLessThan(100);
		});

		test('should not grow with its content in a fixed-width container', async ({ page }) => {
			await page.setContent(`<div style="width: 300px"><kol-card _label="Card">${WIDE_TABLE}</kol-card></div>`);
			await page.waitForChanges();
			const { article } = await cardAndArticleWidths(page);
			expect(article).toBeLessThanOrEqual(300.5);
		});

		test('should shrink below the content width with a close button', async ({ page }) => {
			await page.setContent(`<div style="display: grid"><kol-card _label="Card" _has-closer>${WIDE_TABLE}</kol-card></div>`);
			await page.waitForChanges();
			expect(await minContentWidth(page)).toBeLessThan(100);
		});

		test('should not grow with its content in a fixed-width container with a close button', async ({ page }) => {
			await page.setContent(`<div style="width: 300px"><kol-card _label="Card" _has-closer>${WIDE_TABLE}</kol-card></div>`);
			await page.waitForChanges();
			const { article } = await cardAndArticleWidths(page);
			expect(article).toBeLessThanOrEqual(300.5);
		});
	});
});
