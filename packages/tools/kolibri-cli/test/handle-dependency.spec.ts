import fs from 'fs';
import assert from 'node:assert';
import os from 'os';
import path from 'path';
import { HandleDependencyTask } from '../src/migrate/runner/tasks/common/HandleDependencyTask';

describe('HandleDependencyTask', () => {
	it('adds missing dependencies and keeps the declared ones in their section', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const cwd = process.cwd();
		process.chdir(tmpDir);
		fs.writeFileSync('package.json', '{\n\t"dependencies": {\n\t\t"rimraf": "6.1.4"\n\t}\n}\n');

		HandleDependencyTask.getInstance({ lodash: '1.0.0' }, { mocha: '2.0.0', rimraf: '3.0.2' }, '^1').run();

		process.chdir(cwd);
		assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(tmpDir, 'package.json'), 'utf8')), {
			dependencies: { rimraf: '6.1.4', lodash: '1.0.0' },
			devDependencies: { mocha: '2.0.0' },
		});
	});
});
