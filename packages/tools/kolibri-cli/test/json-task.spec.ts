import fs from 'fs';
import assert from 'node:assert';
import os from 'os';
import path from 'path';
import { JsonTask } from '../src/migrate/runner/tasks/common/JsonTask';

describe('JsonTask', () => {
	it('merges config into package.json', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const cwd = process.cwd();
		process.chdir(tmpDir);
		fs.writeFileSync('package.json', '{"name":"test"}');

		const task = JsonTask.getInstance('scripts', { scripts: { test: 'mocha' } }, '^1');
		task.run();

		process.chdir(cwd);
		const pkg = JSON.parse(fs.readFileSync(path.join(tmpDir, 'package.json'), 'utf8'));
		assert.equal(pkg.scripts.test, 'mocha');
	});

	it('keeps a value the project already defines', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const cwd = process.cwd();
		process.chdir(tmpDir);
		fs.writeFileSync('package.json', '{"files":["dist"],"scripts":{"prepare":"npm-run-all prepare:*"}}');

		JsonTask.getInstance('scripts.prepare', { scripts: { postprepare: 'echo', prepare: 'cpy' } }, '^1').run();

		process.chdir(cwd);
		assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(tmpDir, 'package.json'), 'utf8')), {
			files: ['dist'],
			scripts: { prepare: 'npm-run-all prepare:*', postprepare: 'echo' },
		});
	});
});
