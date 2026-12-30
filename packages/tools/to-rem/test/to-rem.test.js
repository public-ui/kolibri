import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { compileString, NodePackageImporter } from 'sass-embedded';

const compile = (value) =>
	compileString(`@use 'pkg:@public-ui/to-rem' as *; a { width: ${value}; }`, {
		importers: [new NodePackageImporter(fileURLToPath(new URL('.', import.meta.url)))],
		style: 'compressed',
	}).css;

test('to-rem() divides by the root font size custom property and falls back to 16', () => {
	assert.equal(compile('to-rem(20)'), 'a{width:calc(20*1rem/var(--kolibri-root-font-size, 16))}');
});

test('to-rem() accepts negative numbers, Sass variables and custom properties', () => {
	assert.equal(compile('to-rem(-7)'), 'a{width:calc(-7*1rem/var(--kolibri-root-font-size, 16))}');
	assert.equal(compile('to-rem(var(--size, 48))'), 'a{width:calc(var(--size, 48)*1rem/var(--kolibri-root-font-size, 16))}');
});
