import { describe, it } from 'mocha';
import assert from 'node:assert/strict';
import stylelint from 'stylelint';
import plugin from './require-to-rem.js';

const config = (secondaryOptions) => ({
	plugins: [plugin],
	rules: { 'kolibri/common-require-to-rem': [true, secondaryOptions] },
	customSyntax: 'postcss-scss',
});

const srcPath = '/repo/packages/themes/default/src/components/button.scss';

describe('kolibri/require-to-rem', () => {
	it('warns about a raw px length on a scaling property', async () => {
		const result = await stylelint.lint({
			code: '.button { font-size: 16px; }',
			config: config(),
			codeFilename: srcPath,
		});
		assert.equal(result.results[0].warnings.length, 1);
		assert.equal(result.results[0].warnings[0].rule, 'kolibri/common-require-to-rem');
		assert.equal(result.results[0].warnings[0].severity, 'warning');
	});

	it('warns about a raw rem length on a scaling property', async () => {
		const result = await stylelint.lint({
			code: '.button { width: 2rem; }',
			config: config(),
			codeFilename: srcPath,
		});
		assert.equal(result.results[0].warnings.length, 1);
	});

	it('accepts the to-rem() function and unitless values', async () => {
		const result = await stylelint.lint({
			code: '.button { width: to-rem(44); margin: 0 auto; }',
			config: config(),
			codeFilename: srcPath,
		});
		assert.equal(result.results[0].warnings.length, 0);
	});

	it('ignores the default non-scaling properties', async () => {
		const result = await stylelint.lint({
			code: '.button { border: 1px solid black; border-bottom: 1px solid black; border-radius: 4px; border-width: 1px; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2); outline-offset: 2px; }',
			config: config(),
			codeFilename: srcPath,
		});
		assert.equal(result.results[0].warnings.length, 0);
	});

	it('extends the ignored properties through the secondary option', async () => {
		const code = '.button { padding: 10px; }';
		const reported = await stylelint.lint({ code, config: config(), codeFilename: srcPath });
		const ignored = await stylelint.lint({
			code,
			config: config({ ignoreProperties: ['padding'] }),
			codeFilename: srcPath,
		});
		assert.equal(reported.results[0].warnings.length, 1);
		assert.equal(ignored.results[0].warnings.length, 0);
	});

	it('ignores files outside /src/', async () => {
		const result = await stylelint.lint({
			code: '.button { font-size: 16px; }',
			config: config(),
			codeFilename: '/repo/dist/button.css',
		});
		assert.equal(result.results[0].warnings.length, 0);
	});
});
