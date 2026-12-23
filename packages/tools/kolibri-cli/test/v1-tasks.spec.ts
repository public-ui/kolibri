import fs from 'fs';
import assert from 'node:assert';
import os from 'os';
import path from 'path';
import { TaskRunner } from '../src/migrate/runner/task-runner';
import { v1Tasks } from '../src/migrate/runner/tasks/v1';
import { getAssetTasks } from '../src/migrate/runner/tasks/v1/assets';

describe('v1 tasks with target version 5', () => {
	let output: string;

	before(() => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const file = path.join(tmpDir, 'component.tsx');
		fs.writeFileSync(
			file,
			`<KolButton _ariaLabel={close} _label="" />
<KolButton _ariaLabel="A" _label=""><img slot="expert" /></KolButton>
<KolInputCheckbox _label="A" _type="checkbox" />
<KolInputColor _label="A" _list={colors} />
<KolInputDate _label="A" _list={dates} />
<KolLink _label="A" _ariaControls="nav" _disabled />
<KolLinkButton _label="A" _ariaControls="nav" _disabled />
<KolSplitButton _label="A" _accessKey="s" _show />
`,
		);
		const runner = new TaskRunner(tmpDir, '5.0.0-rc.5', '1.7.31', { migrate: { tasks: {} } });
		runner.registerTasks(v1Tasks);
		runner.run();
		output = fs.readFileSync(file, 'utf8');
	});

	it('moves the aria label to an empty label, but keeps an expert slot', () => {
		assert.ok(output.includes('<KolButton _label={close} />'), output);
		assert.ok(output.includes('<KolButton data-removed-_ariaLabel="A" _label=""><img slot="expert" /></KolButton>'), output);
	});

	it('renames the properties of the kol-input-* components', () => {
		assert.ok(output.includes('<KolInputCheckbox _label="A" _variant="default" />'), output);
		assert.ok(output.includes('<KolInputColor _label="A" _suggestions={colors} />'), output);
		assert.ok(output.includes('<KolInputDate _label="A" _suggestions={dates} />'), output);
	});

	it('keeps the properties the target version supports', () => {
		assert.ok(output.includes('<KolLink _label="A" _ariaControls="nav" _disabled />'), output);
		assert.ok(output.includes('<KolLinkButton _label="A" _ariaControls="nav" _disabled />'), output);
		assert.ok(output.includes('<KolSplitButton _label="A" _accessKey="s" data-removed-_show />'), output);
	});

	it('copies no Codicon assets', () => {
		assert.deepStrictEqual(getAssetTasks('.', '1.7.31', '5.0.0-rc.5'), []);
	});
});
