import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import { describe, it } from 'node:test';

const THEMES_DIR = new URL('../../../themes/', import.meta.url);

const themes = fs.readdirSync(THEMES_DIR).filter((dir) => fs.existsSync(new URL(`${dir}/package.json`, THEMES_DIR)));

describe('theme packages', () => {
	it('declare their CSS files as side effects, so bundlers keep the documented CSS imports', () => {
		assert.ok(themes.length > 0);
		themes.forEach((theme) => {
			const { sideEffects } = JSON.parse(fs.readFileSync(new URL(`${theme}/package.json`, THEMES_DIR), 'utf8'));
			assert.deepEqual(sideEffects, ['*.css'], theme);
		});
	});

	it('contain every file their CSS assets reference, so bundlers can resolve the imports', () => {
		themes.forEach((theme) => {
			const assetsDir = new URL(`${theme}/assets/`, THEMES_DIR);
			const cssFiles = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir, { recursive: true }).filter((file) => file.endsWith('.css')) : [];
			cssFiles.forEach((file) => {
				const cssUrl = new URL(file.replaceAll('\\', '/'), assetsDir);
				for (const [, reference] of fs.readFileSync(cssUrl, 'utf8').matchAll(/url\(['"]?(?!data:|https?:)([^'")?#]+)/g)) {
					assert.ok(fs.existsSync(new URL(reference, cssUrl)), `${theme}/assets/${file}: ${reference}`);
				}
			});
		});
	});

	it('serve bundlers the entry without the components code, and Node and CDNs the self-contained one', () => {
		themes.forEach((theme) => {
			const { exports, main, module } = JSON.parse(fs.readFileSync(new URL(`${theme}/package.json`, THEMES_DIR), 'utf8'));
			assert.deepEqual(
				Object.entries(exports['.']),
				[
					['types', './dist/index.d.ts'],
					['unpkg', './dist/index.mjs'],
					['node', { import: './dist/index.mjs', require: './dist/index.cjs' }],
					['import', './dist/index.bundler.mjs'],
					['require', './dist/index.cjs'],
				],
				theme,
			);
			assert.equal(module, './dist/index.bundler.mjs', theme);
			assert.equal(main, './dist/index.cjs', theme);
		});
	});
});
