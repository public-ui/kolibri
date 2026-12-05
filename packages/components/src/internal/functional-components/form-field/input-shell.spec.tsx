import { h } from '@stencil/core';

import { renderFunctionalComponentToSpecPage } from '../../../utils/testing';
import { getInputAdornments } from './adornments';
import { InputFC } from './input';
import { InputContainerFC } from './input-container';
import { SuggestionsFC } from './suggestions';

const error = { _type: 'error' as const, _description: 'Error' };

describe('InputContainerFC', () => {
	it.each([
		['the default', {}],
		['a start adornment', { startAdornment: h('i', { class: { start: true } }) }],
		['an end adornment', { endAdornment: [h('i', { class: { end: true } })] }],
		['disabled with a touched error', { disabled: true, msg: error, touched: true }],
	])('renders %s', async (_, props) => {
		const page = await renderFunctionalComponentToSpecPage(() => (
			<InputContainerFC {...props}>
				<input aria-disabled={undefined} />
			</InputContainerFC>
		));
		expect(page.root).toMatchSnapshot();
	});
});

describe('getInputAdornments', () => {
	it('renders the field-specific content outside the icons', async () => {
		const { startAdornment, endAdornment } = getInputAdornments({
			icons: { left: 'kolicon-a', right: 'kolicon-b' },
			startAdornment: h('i', { class: { start: true } }),
			endAdornment: h('i', { class: { end: true } }),
		});
		const page = await renderFunctionalComponentToSpecPage(() => (
			<InputContainerFC startAdornment={startAdornment} endAdornment={endAdornment}>
				<input aria-disabled={undefined} />
			</InputContainerFC>
		));
		expect(page.root).toMatchSnapshot();
	});
});

describe('InputFC', () => {
	it.each([
		['the default', {}],
		['states and a touched error', { disabled: true, required: true, readonly: true, touched: true, msg: error }],
		['a hidden label and descriptions', { hideLabel: true, label: 'Label', ariaDescribedBy: ['field-hint-nonce'] }],
		['suggestions', { suggestions: h(SuggestionsFC, { id: 'field-nonce', suggestions: ['a', 1] }) }],
	])('renders %s', async (_, props) => {
		const page = await renderFunctionalComponentToSpecPage(() => (
			<div>
				<InputFC id="field-nonce" {...props} />
			</div>
		));
		expect(page.root).toMatchSnapshot();
	});
});
