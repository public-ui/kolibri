import fs from 'fs';
import assert from 'node:assert';
import os from 'os';
import path from 'path';
import { RefactorPropertyErrorToMsg } from '../src/migrate/runner/tasks/common/RefactorPropertyErrorToMsg';

describe('RefactorPropertyErrorToMsg', () => {
	it('moves _error to _msg with error object', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const tsxPath = path.join(tmpDir, 'component.tsx');
		fs.writeFileSync(tsxPath, '<KolInputText _error="Oops"></KolInputText>');
		const htmlPath = path.join(tmpDir, 'sample.html');
		fs.writeFileSync(htmlPath, '<kol-input-text _error="Oops"></kol-input-text>');

		const task = RefactorPropertyErrorToMsg.getInstance('kol-input-text', '^1');
		task.run(tmpDir);

		const tsxContent = fs.readFileSync(tsxPath, 'utf8');
		const htmlContent = fs.readFileSync(htmlPath, 'utf8');
		assert.ok(tsxContent.includes("_msg={{ _type: 'error', _description: 'Oops' }}"));
		assert.ok(htmlContent.includes('_msg=\'{"_type":"error","_description":"Oops"}\''));
	});

	it('moves _error behind an arrow function and with nested braces', () => {
		const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-')), 'component.tsx');
		fs.writeFileSync(file, '<KolInputText _on={{ onBlur: () => check() }} _error={t(`a ${b} c`)} />');

		RefactorPropertyErrorToMsg.getInstance('kol-input-text', '^1').run(path.dirname(file));

		assert.strictEqual(
			fs.readFileSync(file, 'utf8'),
			"<KolInputText _on={{ onBlur: () => check() }} _msg={(t(`a ${b} c`)) ? { _type: 'error', _description: t(`a ${b} c`) } : undefined} />",
		);
	});

	it('resets the message if the error is empty', () => {
		const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-')), 'component.tsx');
		fs.writeFileSync(file, '<><KolInputText _error={errors.name} /><KolInputText _error={a || \'\'} /><KolInputText _error="" /></>');

		RefactorPropertyErrorToMsg.getInstance('kol-input-text', '^1').run(path.dirname(file));

		assert.strictEqual(
			fs.readFileSync(file, 'utf8'),
			"<><KolInputText _msg={errors.name ? { _type: 'error', _description: errors.name } : undefined} />" +
				"<KolInputText _msg={(a || '') ? { _type: 'error', _description: a || '' } : undefined} /><KolInputText /></>",
		);
	});
});
