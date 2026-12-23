import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import { describe, it } from 'node:test';

const THEMES_DIR = new URL('../../../themes/', import.meta.url);

describe('theme packages', () => {
	it('declare their CSS files as side effects, so bundlers keep the documented CSS imports', () => {
		const themes = fs.readdirSync(THEMES_DIR).filter((dir) => fs.existsSync(new URL(`${dir}/package.json`, THEMES_DIR)));
		assert.ok(themes.length > 0);
		themes.forEach((theme) => {
			const { sideEffects } = JSON.parse(fs.readFileSync(new URL(`${theme}/package.json`, THEMES_DIR), 'utf8'));
			assert.deepEqual(sideEffects, ['*.css'], theme);
		});
	});
});
