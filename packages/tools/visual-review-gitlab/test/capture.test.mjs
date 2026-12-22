import * as assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { test } from 'node:test';

import { capture, failedTests } from '../src/capture.mjs';
import { readConfig } from '../src/config.mjs';
import { tempDir, writeFiles } from './helpers.mjs';

const script = (body) => ({ VISUAL_TEST_COMMAND: 'node run.mjs', body: `import fs from 'node:fs';\n${body}` });
const project = ({ body }) => writeFiles(tempDir(), { 'run.mjs': body, '.visual-snapshots/old.png': 'stale' });

test('lists failed tests of nested suites and ignores passed and flaky ones', () => {
	const spec = (title, status) => ({
		title,
		file: 'form.spec.ts',
		tests: [{ status, projectName: 'chromium', results: [{ error: { message: '\u001b[31mBoom\u001b[39m\nstack' } }] }],
	});
	const errors = failedTests({ suites: [{ suites: [{ specs: [spec('bad', 'unexpected'), spec('good', 'expected'), spec('shaky', 'flaky')] }] }] });
	assert.deepEqual(errors, [{ test: '[chromium] bad', route: 'form.spec.ts › bad', message: 'Boom' }]);
});

test('a capture run starts with an empty snapshot folder', () => {
	const run = script(`fs.writeFileSync(process.env.PLAYWRIGHT_JSON_OUTPUT_FILE, '{}');`);
	const cwd = project(run);
	assert.deepEqual(capture(readConfig(run), cwd), []);
	assert.equal(fs.existsSync(path.join(cwd, '.visual-snapshots/old.png')), false);
});

test('a run without a result file or with an unexplained exit code throws', () => {
	const silent = script('');
	assert.throws(() => capture(readConfig(silent), project(silent)), /reporter "json"/);
	const crashed = script(`fs.writeFileSync(process.env.PLAYWRIGHT_JSON_OUTPUT_FILE, '{}'); process.exit(3);`);
	assert.throws(() => capture(readConfig(crashed), project(crashed)), /exit code 3/);
});

test('the snapshot folder, which is emptied, must lie below the project folder', () => {
	for (const folder of ['..', '.', '/tmp', '../other', 'a/../..']) assert.throws(() => readConfig({ VISUAL_SNAPSHOT_DIR: folder }), /below the project folder/);
	assert.equal(readConfig({ VISUAL_SNAPSHOT_DIR: 'e2e/shots' }).snapshotDir, path.normalize('e2e/shots'));
});
