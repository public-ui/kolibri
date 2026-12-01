import { expect, type Page } from '@playwright/test';
import { test } from '@stencil/playwright';
import { setContentWithRetry } from '../../e2e/utils/setContentWithRetry';

const COMPONENT_NAME = 'kol-single-select';
const OPTIONS = [
	{ label: 'North', value: 'N' },
	{ label: 'South', value: 'S' },
	{ label: 'West', value: 'W' },
	{ label: 'East', value: 'E' },
];

const isOpen = (page: Page) => page.locator('.kol-custom-suggestions-options-group--open').isVisible();
const getOptionCount = (page: Page) =>
	page.evaluate(() => document.querySelector('kol-single-select')?.shadowRoot?.querySelectorAll('.kol-custom-suggestions-options-group li').length);

test.describe('repro: empty listbox after clear and unmatched filter', () => {
	test('shows all options when reopening after clear, type and leave', async ({ page }) => {
		await setContentWithRetry(
			page,
			`<kol-single-select _label="Input" _options='${JSON.stringify(OPTIONS)}'></kol-single-select><button id="after" type="button">After</button>`,
		);
		const input = page.locator('input.kol-single-select__input');
		const clearButton = page.locator('.kol-single-select__delete button');

		// Auswahl treffen, X sichtbar
		await input.click();
		await page.getByRole('listbox').getByText('East').click({ force: true });
		await expect(input).toHaveValue('East');
		await page.waitForTimeout(300);

		// X: Auswahl auf null, Liste offen mit allen Optionen
		await clearButton.click({ force: true });
		await expect(input).toHaveValue('');
		console.log('PROBE nach X: li=', await getOptionCount(page), 'open=', await isOpen(page));

		// „d" tippen: kein Treffer, Liste leer
		await input.type('d');
		await page.waitForChanges();
		console.log('PROBE nach tippen: li=', await getOptionCount(page));

		// weg-Tabben
		await page.keyboard.press('Tab');
		await page.waitForChanges();
		expect(await isOpen(page)).toBe(false);

		// wieder fokussieren und öffnen
		await input.click();
		await page.keyboard.press('ArrowDown');
		await page.waitForChanges();
		console.log(
			'PROBE nach reopen: open=',
			await isOpen(page),
			'li=',
			await getOptionCount(page),
			'value=',
			await page.locator('kol-single-select').evaluate((e: HTMLKolSingleSelectElement) => e._value),
		);
		expect(await isOpen(page)).toBe(true);
		expect(await getOptionCount(page)).toBe(4);
	});
});
