import * as assert from 'node:assert/strict';
import { test } from 'node:test';

import { pack, pruneBaselines, pushBaseline, resolveBaseline } from '../src/baseline.mjs';
import { listScreenshots } from '../src/compare.mjs';
import { tempDir, writeFiles } from './helpers.mjs';

const SHA = 'a'.repeat(40);
const log = () => {};
const shots = () => writeFiles(tempDir(), { 'chromium/a.png': 'a', 'b.png': 'b' });

test('a pushed baseline is what a merge request gets back', async () => {
	const store = new Map();
	const gitlab = { downloadBaseline: async (sha) => store.get(sha) ?? null, uploadBaseline: async (sha, data) => store.set(sha, data) };
	await pushBaseline({ gitlab, sha: SHA, snapshotDir: shots(), log });
	const { dir, fallback } = await resolveBaseline({ gitlab, sha: SHA, config: {}, log });
	assert.equal(fallback, null);
	assert.deepEqual(listScreenshots(dir), ['b.png', 'chromium/a.png']);
});

test('an existing baseline is not uploaded again', async () => {
	const gitlab = { downloadBaseline: async () => pack(shots()), uploadBaseline: () => assert.fail('uploaded') };
	await pushBaseline({ gitlab, sha: SHA, snapshotDir: shots(), log });
});

test('without a published baseline the base commit is captured', async () => {
	for (const downloadBaseline of [async () => null, async () => Promise.reject(new Error('403'))]) {
		const captureAt = (sha, dir) => writeFiles(dir, { 'a.png': sha });
		const { dir, fallback } = await resolveBaseline({ gitlab: { downloadBaseline }, sha: SHA, config: {}, captureAt, log });
		assert.match(fallback, /captured in the job/);
		assert.deepEqual(listScreenshots(dir), ['a.png']);
	}
});

test('a base commit that cannot be captured yields an empty baseline', async () => {
	const captureAt = () => {
		throw new Error('no tests');
	};
	const { dir, fallback } = await resolveBaseline({ gitlab: { downloadBaseline: async () => null }, sha: SHA, config: {}, captureAt, log });
	assert.match(fallback, /none/);
	assert.deepEqual(listScreenshots(dir), []);
});

test('pruning deletes only baselines older than the limit', async () => {
	const deleted = [];
	const now = Date.parse('2026-06-01');
	const gitlab = {
		listBaselines: async () => [
			{ id: 1, created_at: '2026-01-01' },
			{ id: 2, created_at: '2026-05-20' },
		],
		deletePackage: async (id) => deleted.push(id),
	};
	await pruneBaselines({ gitlab, keepDays: 90, now, log });
	assert.deepEqual(deleted, [1]);
});
