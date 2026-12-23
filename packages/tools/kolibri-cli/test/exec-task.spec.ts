import assert from 'node:assert';
import { ExecTask } from '../src/migrate/runner/tasks/common/ExecTask';
import { POST_MESSAGES } from '../src/migrate/shares/reuse';

describe('ExecTask', () => {
	it('executes given command', () => {
		const cp = require('child_process');
		const original = cp.execSync;
		let called = '';
		(cp as any).execSync = (cmd: string) => {
			called = cmd;
			return Buffer.from('');
		};

		const task = ExecTask.getInstance('echo "works"', '^1');
		task.run();

		(cp as any).execSync = original;
		assert.strictEqual(called, 'echo "works"');
	});

	it('reports a failed command', () => {
		POST_MESSAGES.clear();
		ExecTask.getInstance('node -e "process.exit(1)"', '^1').run();

		const messages = Array.from(POST_MESSAGES);
		POST_MESSAGES.clear();
		assert.equal(messages.length, 1);
		assert.equal(messages[0].type, 'error');
	});
});
