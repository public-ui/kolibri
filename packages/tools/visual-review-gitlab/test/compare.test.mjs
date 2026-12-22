import * as assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { test } from 'node:test';

import { compareFolders, diffImages, itemNames } from '../src/compare.mjs';
import { png, tempDir, writeFiles } from './helpers.mjs';

const RED = [255, 0, 0];
const BLUE = [0, 0, 255];
const failure = { test: 'form', route: 'form.spec.ts › form', message: 'Timeout' };

function compare(baseline, actual, options = {}) {
	const outDir = path.join(tempDir(), 'out');
	const report = compareFolders({
		baselineDir: writeFiles(tempDir(), baseline),
		actualDir: writeFiles(tempDir(), actual),
		outDir,
		packageName: 'web',
		threshold: 0.2,
		maxDiffPixels: 0,
		errors: [],
		context: { pr: 7, head: 'abc' },
		...options,
	});
	return { outDir, report, items: Object.fromEntries(report.packages[0].items.map((item) => [item.name, item])) };
}

test('classifies unchanged, changed, added and removed screenshots and copies the images that differ', () => {
	const { items, outDir, report } = compare(
		{ 'chromium/a.png': png(RED), 'chromium/b.png': png(RED), 'chromium/c.png': png(RED) },
		{ 'chromium/a.png': png(RED), 'chromium/b.png': png(BLUE), 'chromium/d.png': png(RED) },
	);
	assert.deepEqual(report.summary, { unchanged: 1, changed: 1, added: 1, removed: 1, error: 0 });
	assert.equal(items['chromium-b'].diffPixels, 100);
	assert.equal(items['chromium-b'].route, 'chromium/b.png');
	assert.deepEqual(fs.readdirSync(path.join(outDir, 'web')).sort(), [
		'chromium-b.actual.png',
		'chromium-b.diff.png',
		'chromium-b.expected.png',
		'chromium-c.expected.png',
		'chromium-d.actual.png',
	]);
});

test('a missing screenshot is an error instead of a removal while tests failed', () => {
	const { items, report } = compare({ 'a.png': png(RED) }, {}, { errors: [failure] });
	assert.equal(items.a.status, 'error');
	assert.deepEqual(report.packages[0].errors, [failure]);
});

test('an empty capture run without failed tests is a configuration error', () => {
	assert.throws(() => compare({ 'a.png': png(RED) }, {}), /snapshotPathTemplate/);
});

test('the digest changes when an unchanged screenshot disappears', () => {
	const other = { 'b.png': png(RED) };
	const before = compare({ 'a.png': png(RED), ...other }, { 'a.png': png(RED), ...other });
	const after = compare({ 'a.png': png(RED), ...other }, other);
	assert.notEqual(before.report.digest, after.report.digest);
});

test('maxDiffPixels tolerates pixels, but never a different size', () => {
	const options = { threshold: 0.2, maxDiffPixels: 200 };
	assert.equal(diffImages(png(RED), png(RED, { dots: [[1, 1]] }), options), null);
	assert.deepEqual(diffImages(png(RED), png(RED, { height: 12 }), options).details.sizeMismatch, { expected: [10, 10], actual: [10, 12] });
});

test('item names are safe and unique', () => {
	const names = itemNames(['chromium/form.spec.ts/error state.png', 'a b.png', 'a-b.png', 'A/b.png', 'ä.png']);
	assert.equal(names.get('chromium/form.spec.ts/error state.png'), 'chromium-form-spec-ts-error-state');
	assert.equal(new Set([...names.values()].map((name) => name.toLowerCase())).size, 5);
	for (const name of names.values()) assert.match(name, /^[A-Za-z0-9_]+(-[A-Za-z0-9_]+)*$/);
});
