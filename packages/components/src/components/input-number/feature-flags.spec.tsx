import type * as AdoptedStyleSheets from 'adopted-style-sheets';

// The component reads the flag via adopted-style-sheets' getFeatureFlag; mock only that export.
jest.mock('adopted-style-sheets', () => {
	const actual: typeof AdoptedStyleSheets = jest.requireActual('adopted-style-sheets');
	return { ...actual, getFeatureFlag: jest.fn() };
});

import { h } from '@stencil/core';
import { newSpecPage } from '@stencil/core/testing';
import { getFeatureFlag } from 'adopted-style-sheets';
import { KolInputNumber } from './component';

const getFeatureFlagMock = getFeatureFlag as jest.Mock;

const render = (props: { _disabled?: boolean; _readOnly?: boolean } = {}) =>
	newSpecPage({
		components: [KolInputNumber],
		template: () => <kol-input-number _label="Number" {...props} />,
	});

describe('KolInputNumber – inputNumberButtons feature flag', () => {
	afterEach(() => {
		getFeatureFlagMock.mockReset();
	});

	it('renders step buttons when flag is not set (default)', async () => {
		getFeatureFlagMock.mockReturnValue(undefined);
		const page = await render();
		await page.waitForChanges();

		expect(page.root?.shadowRoot?.querySelector('.kol-input-number__step-button-up')).not.toBeNull();
		expect(page.root?.shadowRoot?.querySelector('.kol-input-number__step-button-down')).not.toBeNull();
	});

	it('renders step buttons when flag is "show"', async () => {
		getFeatureFlagMock.mockReturnValue('show');
		const page = await render();
		await page.waitForChanges();

		expect(page.root?.shadowRoot?.querySelector('.kol-input-number__step-button-up')).not.toBeNull();
		expect(page.root?.shadowRoot?.querySelector('.kol-input-number__step-button-down')).not.toBeNull();
	});

	it('hides step buttons when flag is "hide"', async () => {
		getFeatureFlagMock.mockReturnValue('hide');
		const page = await render();
		await page.waitForChanges();

		expect(page.root?.shadowRoot?.querySelector('.kol-input-number__step-button-up')).toBeNull();
		expect(page.root?.shadowRoot?.querySelector('.kol-input-number__step-button-down')).toBeNull();
	});

	it('renders the step buttons natively disabled and hidden when disabled, even if the flag is "show"', async () => {
		getFeatureFlagMock.mockImplementation((key: string) => (key === 'inputNumberButtons' ? 'show' : undefined));
		const page = await render({ _disabled: true });
		await page.waitForChanges();

		const up = page.root?.shadowRoot?.querySelector('.kol-input-number__step-button-up');
		const down = page.root?.shadowRoot?.querySelector('.kol-input-number__step-button-down');
		expect(up).not.toBeNull();
		expect(down).not.toBeNull();
		expect(up?.hasAttribute('disabled')).toBe(true);
		expect(down?.hasAttribute('disabled')).toBe(true);
	});

	it('does not render the step buttons at all when disabled in the focusable model, even if the flag is "show"', async () => {
		getFeatureFlagMock.mockImplementation((key: string) => (key === 'inputNumberButtons' ? 'show' : key === 'disabledBehavior' ? 'focusable' : undefined));
		const page = await render({ _disabled: true });
		await page.waitForChanges();

		expect(page.root?.shadowRoot?.querySelector('.kol-input-number__step-button-up')).toBeNull();
		expect(page.root?.shadowRoot?.querySelector('.kol-input-number__step-button-down')).toBeNull();
	});

	it('keeps step buttons hidden when read-only, even if the flag is "show"', async () => {
		getFeatureFlagMock.mockReturnValue('show');
		const page = await render({ _readOnly: true });
		await page.waitForChanges();

		expect(page.root?.shadowRoot?.querySelector('.kol-input-number__step-button-up')).toBeNull();
		expect(page.root?.shadowRoot?.querySelector('.kol-input-number__step-button-down')).toBeNull();
	});
});
