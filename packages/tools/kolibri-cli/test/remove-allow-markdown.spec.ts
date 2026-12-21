import fs from 'fs';
import assert from 'node:assert';
import os from 'os';
import path from 'path';
import { RemoveAllowMarkdownTask } from '../src/migrate/runner/tasks/v5/remove-allow-markdown';

describe('RemoveAllowMarkdownTask', () => {
	it('removes the attribute and the info popover object entry', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const tsxPath = path.join(tmpDir, 'component.tsx');
		fs.writeFileSync(
			tsxPath,
			[
				'<KolInputCheckbox _allowMarkdown _label="Label"></KolInputCheckbox>',
				'<KolInputText _allowMarkdown={true} _label="Label"></KolInputText>',
				'<KolTextarea _label="Label" _allowMarkdown={false}></KolTextarea>',
				"<KolSelect _infoPopover={{ _label: 'hint', _allowMarkdown: true, _content: 'Info' }}></KolSelect>",
				'<KolInputEmail _infoPopover={{ _allowMarkdown: true }}></KolInputEmail>',
			].join('\n'),
		);
		const htmlPath = path.join(tmpDir, 'sample.html');
		fs.writeFileSync(htmlPath, `<kol-input-text _infoPopover='{"_label":"hint","_allowMarkdown":true,"_content":"Info"}'></kol-input-text>`);

		const task = RemoveAllowMarkdownTask.getInstance('^4');
		task.run(tmpDir);

		const tsxContent = fs.readFileSync(tsxPath, 'utf8');
		assert.ok(!tsxContent.includes('_allowMarkdown'));
		assert.match(tsxContent, /<KolInputCheckbox _label="Label">/);
		assert.match(tsxContent, /<KolInputText _label="Label">/);
		assert.match(tsxContent, /<KolTextarea _label="Label">/);
		assert.match(tsxContent, /_infoPopover=\{\{ _label: 'hint', _content: 'Info' \}\}/);
		assert.match(tsxContent, /_infoPopover=\{\{\s*\}\}/);

		const htmlContent = fs.readFileSync(htmlPath, 'utf8');
		assert.ok(!htmlContent.includes('_allowMarkdown'));
		assert.match(htmlContent, /_infoPopover='\{"_label":"hint","_content":"Info"\}'/);
	});
});
