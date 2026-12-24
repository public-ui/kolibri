import fs from 'fs';
import assert from 'node:assert';
import os from 'os';
import path from 'path';
import { TaskRunner } from '../src/migrate/runner/task-runner';
import { ReplaceCustomClassTasks } from '../src/migrate/runner/tasks/v5/custom-class';
import { POST_MESSAGES } from '../src/migrate/shares/reuse';

describe('ReplaceCustomClassTasks', () => {
	beforeEach(() => {
		ReplaceCustomClassTasks.forEach((task) => task.setStatus('pending'));
	});

	it('moves an active _customClass to _variant, marks the others and reports what is left to do', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const tsxPath = path.join(tmpDir, 'component.tsx');
		fs.writeFileSync(
			tsxPath,
			[
				'<>',
				'<KolButton _label="A" _variant="custom" _customClass="cta" />',
				'<KolLinkButton _label="B" _customClass={name} _variant="custom" />',
				'<KolButton _label="C" _variant="primary" _customClass="cta" />',
				'<KolPagination _max={9} _customClass="cta" />',
				"<KolInputText _label=\"D\" _smartButton={{ _label: 'E', _customClass: 'cta' }} />",
				'</>;',
			].join('\n'),
		);
		const htmlPath = path.join(tmpDir, 'sample.html');
		fs.writeFileSync(htmlPath, '<kol-split-button _label="F" _variant="custom" _custom-class="cta"></kol-split-button>');

		POST_MESSAGES.clear();
		const runner = new TaskRunner(tmpDir, '5.0.0', '4.8.0', { migrate: { tasks: {} } });
		runner.registerTasks(ReplaceCustomClassTasks);
		runner.run();
		runner.report();
		const messages = Array.from(POST_MESSAGES);
		POST_MESSAGES.clear();

		assert.deepEqual(fs.readFileSync(tsxPath, 'utf8').split('\n').slice(1, 5), [
			'<KolButton _label="A" _variant="cta" />',
			'<KolLinkButton _label="B" _variant={name} />',
			'<KolButton _label="C" _variant="primary" data-removed-_customClass="cta" />',
			'<KolPagination _max={9} data-removed-_customClass="cta" />',
		]);
		assert.equal(fs.readFileSync(htmlPath, 'utf8'), '<kol-split-button _label="F" _variant="cta"></kol-split-button>');
		assert.ok(messages.some(({ message }) => message.includes('".cta" → ".kol-button--cta"')));
		assert.ok(messages.some(({ positions }) => positions?.length === 1 && positions[0].endsWith('component.tsx:6')));
	});
});
