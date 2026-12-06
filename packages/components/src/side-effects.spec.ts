import fs from 'node:fs';
import path from 'node:path';

/**
 * Pins the `sideEffects` field of the package. The modules of the custom elements build
 * (`dist/components/*.js`) only export classes and `defineCustomElement` functions, so they must stay
 * free of side effects: otherwise a bundler keeps all of them as soon as one is imported, and a single
 * component imported through a framework adapter (e.g. `KolBadge` from `@public-ui/react-v19`) loads
 * every component class. The Stencil collection (`dist/collection`, read by other Stencil projects through
 * `collection:main`) is free of side effects too; `module-side-effects.spec.ts` keeps its modules safe to drop.
 * Entry points that do run code on import (the lazy loader, the Stencil `dist` build,
 * `dist/components/index.js` and style sheets) keep their side effects.
 */
const PACKAGE_DIR = path.resolve(__dirname, '..');
const { sideEffects } = JSON.parse(fs.readFileSync(path.join(PACKAGE_DIR, 'package.json'), 'utf8')) as { sideEffects: boolean | string[] };

/** Matches like Vite and webpack: a pattern without a slash matches the file name in every folder. */
const matches = (pattern: string, file: string): boolean => {
	const glob = pattern.includes('/') ? pattern.replace(/^\.\//, '') : `**/${pattern}`;
	const source = glob
		.split(/(\*\*\/|\*\*|\*)/)
		.map((part) => (part === '**/' ? '(?:.*/)?' : part === '**' ? '.*' : part === '*' ? '[^/]*' : part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')))
		.join('');
	return new RegExp(`^${source}$`).test(file);
};
const hasSideEffects = (file: string): boolean => (Array.isArray(sideEffects) ? sideEffects.some((pattern) => matches(pattern, file)) : sideEffects);

describe('package.json sideEffects', () => {
	it('is a list of files, not a blanket true', () => {
		expect(Array.isArray(sideEffects)).toBe(true);
	});

	it.each([
		'dist/components/kol-badge.js',
		'dist/components/kol-input-text.js',
		'dist/components/component2.js',
		'dist/components/prop.validators.js',
		'dist/collection/index.js',
		'dist/collection/core/bootstrap.js',
		'dist/collection/components/badge/component.js',
	])('treats the module %s as free of side effects', (file) => {
		expect(hasSideEffects(file)).toBe(false);
	});

	it.each([
		'dist/index.js',
		'dist/index.cjs.js',
		'dist/components/index.js',
		'dist/esm/loader.js',
		'dist/cjs/loader.cjs.js',
		'dist/kolibri/kolibri.esm.js',
		'dist/loader/index.cjs.js',
		'dist/loader/cdn.js',
		'loader/index.mjs',
		'dist/collection/components/badge/style.css',
		'index.scss',
	])('keeps the side effects of %s', (file) => {
		expect(hasSideEffects(file)).toBe(true);
	});
});
