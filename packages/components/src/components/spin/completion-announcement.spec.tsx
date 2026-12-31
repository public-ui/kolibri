import { h } from '@stencil/core';
import { newSpecPage } from '@stencil/core/testing';

import { translate } from '../../i18n';
import { KolSpin } from './component';

describe('kol-spin completion announcement', () => {
	it('announces the default completion text instead of the loading label when show becomes false', async () => {
		const page = await newSpecPage({
			components: [KolSpin],
			template: () => <kol-spin _show _label="Loading" />,
		});

		page.root!._show = false;
		await page.waitForChanges();

		const alert = page.root?.shadowRoot?.querySelector('[role="alert"]');
		expect(alert?.getAttribute('aria-busy')).toBe('false');
		expect(alert?.textContent?.trim()).toBe(translate('kol-action-done'));
	});
});
