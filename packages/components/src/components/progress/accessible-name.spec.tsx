import { describe, expect, it } from '@jest/globals';
import { newSpecPage } from '@stencil/core/testing';

import { KolProgress } from './component';

describe('kol-progress accessible name', () => {
	it('exposes the label as the accessible name of the visually hidden progress element', async () => {
		const page = await newSpecPage({
			components: [KolProgress],
			html: `<kol-progress _label="Fortschritt" _variant="bar" _max="100" _value="50"></kol-progress>`,
		});

		const progress = page.root?.shadowRoot?.querySelector('progress');
		expect(progress?.getAttribute('aria-label')).toBe('Fortschritt');
	});

	it('falls back to a generic accessible name without a label', async () => {
		const page = await newSpecPage({
			components: [KolProgress],
			html: `<kol-progress _variant="bar" _max="100" _value="50"></kol-progress>`,
		});

		const progress = page.root?.shadowRoot?.querySelector('progress');
		expect(progress?.getAttribute('aria-label')).toBe('kol-progress');
	});

	it('keeps the visible presentation readable by screen readers in the browse mode', async () => {
		const page = await newSpecPage({
			components: [KolProgress],
			html: `<kol-progress _label="Fortschritt" _variant="bar" _max="100" _value="50"></kol-progress>`,
		});

		const bar = page.root?.shadowRoot?.querySelector('.kol-progress__bar');
		expect(bar?.hasAttribute('aria-hidden')).toBe(false);
	});
});
