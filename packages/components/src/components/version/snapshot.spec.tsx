import { newSpecPage } from '@stencil/core/testing';

import { KolVersionTag } from '../../core/component-names';
import { executeSnapshotTests } from '../../utils/testing';
import { KolVersion } from './component';

executeSnapshotTests(KolVersionTag, [KolVersion], [{ _label: '1.0.0' }]);

describe('kol-version without a label', () => {
	it('renders the label that is set after the first render (#11808)', async () => {
		const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
		try {
			const page = await newSpecPage({ components: [KolVersion], html: '<kol-version></kol-version>' });
			page.root?.setAttribute('_label', '1.2.3');
			await page.waitForChanges();

			expect(errorSpy).not.toHaveBeenCalled();
			expect(page.root?.shadowRoot?.textContent).toContain('1.2.3');
		} finally {
			errorSpy.mockRestore();
		}
	});
});
