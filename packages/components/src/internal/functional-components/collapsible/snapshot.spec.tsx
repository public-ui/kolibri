import { h } from '@stencil/core';

import { renderFunctionalComponentToSpecPage } from '../../../utils/testing';
import type { CollapsibleVariant } from './api';
import { CollapsibleFC } from './component';

const VARIANTS: CollapsibleVariant[] = [
	{ block: 'kol-accordion', icons: 'kolicon-chevron-right' },
	{ block: 'kol-details', contentClass: 'indented-text', icons: 'kolicon-chevron-right' },
];

describe.each(VARIANTS)('CollapsibleFC as $block', (variant) => {
	it.each([
		{ disabled: false, label: 'Label', level: 0, open: false },
		{ disabled: false, label: 'Label', level: 0, open: true },
		{ disabled: false, label: 'Label', level: 3, open: false },
		{ disabled: false, label: [{ text: 'partly english', lang: 'en' }, { text: ' Label' }], level: 0, open: false },
		{ disabled: true, label: 'Label', level: 0, open: false },
		{ disabled: true, label: 'Label', level: 0, open: true },
	] as const)('should render with %j', async ({ disabled, label, level, open }) => {
		const page = await renderFunctionalComponentToSpecPage(() => (
			<CollapsibleFC
				{...variant}
				controlId="control"
				detailsOpen={open}
				disabled={disabled}
				expanded={open}
				handleToggle={() => undefined}
				headingId="heading"
				label={typeof label === 'string' ? label : [...label]}
				level={level}
				on={{}}
				open={open}
				refHeadingButton={() => undefined}
				transitionMs={300}
			>
				Content
			</CollapsibleFC>
		));

		expect(page.root).toMatchSnapshot();
	});
});
