import fs from 'fs';
import assert from 'node:assert';
import os from 'os';
import path from 'path';
import { RemoveMsgPropsTask } from '../src/migrate/runner/tasks/common/RemoveMsgPropsTask';

describe('RemoveMsgPropsTask', () => {
	it('removes _variant from _msg and keeps the text of _label', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const tsxPath = path.join(tmpDir, 'component.tsx');
		fs.writeFileSync(tsxPath, `<KolInputText _msg={{ _type: 'error', _description: 'Oops', _label: 'Headline', _variant: 'custom' }}></KolInputText>`);
		const htmlPath = path.join(tmpDir, 'sample.html');
		fs.writeFileSync(htmlPath, `<kol-input-text _msg='{"_type":"error","_description":"Oops","_label":"Headline","_variant":"custom"}'></kol-input-text>`);

		const task = RemoveMsgPropsTask.getInstance('^4');
		task.run(tmpDir);

		const tsxContent = fs.readFileSync(tsxPath, 'utf8');
		const htmlContent = fs.readFileSync(htmlPath, 'utf8');
		assert.strictEqual(tsxContent, `<KolInputText _msg={{ _type: 'error', _description: 'Oops', /* _label: 'Headline', */ }}></KolInputText>`);
		assert.strictEqual(htmlContent, `<kol-input-text _msg='{"_type":"error","_description":"Oops","_label":"Headline"}'></kol-input-text>`);

		// A second run leaves the comment as it is.
		task.run(tmpDir);
		assert.strictEqual(fs.readFileSync(tsxPath, 'utf8'), tsxContent);
	});
});
