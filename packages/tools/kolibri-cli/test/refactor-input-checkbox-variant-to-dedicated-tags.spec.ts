import fs from 'fs';
import assert from 'node:assert';
import os from 'os';
import path from 'path';
import { RenameCheckboxVariantToTagNameTask } from '../src/migrate/runner/tasks/v6/checkbox-variant';

describe('RenameCheckboxVariantToTagNameTask', () => {
	it('renames the switch variant to kol-switch in component files and drops the variant attribute', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const tsxPath = path.join(tmpDir, 'component.tsx');
		fs.writeFileSync(tsxPath, '<KolInputCheckbox _label="Label" _variant="switch" />');

		RenameCheckboxVariantToTagNameTask.getInstance('^4').run(tmpDir);

		const content = fs.readFileSync(tsxPath, 'utf8');
		assert.ok(content.includes('<KolSwitch _label="Label" />'));
		assert.ok(!content.includes('_variant'));
	});

	it('renames the button variant to kol-toggle-button in component files', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const tsxPath = path.join(tmpDir, 'component.tsx');
		fs.writeFileSync(tsxPath, '<KolInputCheckbox _label="Label" _variant="button" />');

		RenameCheckboxVariantToTagNameTask.getInstance('^4').run(tmpDir);

		const content = fs.readFileSync(tsxPath, 'utf8');
		assert.ok(content.includes('<KolToggleButton _label="Label" />'));
		assert.ok(!content.includes('_variant'));
	});

	it('renames the switch variant to kol-switch in markup files', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const htmlPath = path.join(tmpDir, 'component.html');
		fs.writeFileSync(htmlPath, '<kol-input-checkbox _label="Label" _variant="switch"></kol-input-checkbox>');

		RenameCheckboxVariantToTagNameTask.getInstance('^4').run(tmpDir);

		const content = fs.readFileSync(htmlPath, 'utf8');
		assert.ok(content.includes('<kol-switch _label="Label"></kol-switch>'));
		assert.ok(!content.includes('_variant'));
	});

	it('keeps the checkbox and its variant attribute for the default variant', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const htmlPath = path.join(tmpDir, 'component.html');
		fs.writeFileSync(htmlPath, '<kol-input-checkbox _label="Label" _variant="default"></kol-input-checkbox>');

		RenameCheckboxVariantToTagNameTask.getInstance('^4').run(tmpDir);

		const content = fs.readFileSync(htmlPath, 'utf8');
		assert.ok(content.includes('<kol-input-checkbox _label="Label" _variant="default"></kol-input-checkbox>'));
	});

	it('keeps the variant attribute on tags it does not rename', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const tsxPath = path.join(tmpDir, 'component.tsx');
		const source = '<MySwitch _variant="switch" />';
		fs.writeFileSync(tsxPath, source);

		RenameCheckboxVariantToTagNameTask.getInstance('^5').run(tmpDir);

		assert.strictEqual(fs.readFileSync(tsxPath, 'utf8'), source);
	});

	it('renames a tag with `>` in an attribute in front of the variant', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const tsxPath = path.join(tmpDir, 'component.tsx');
		fs.writeFileSync(tsxPath, '<KolInputCheckbox _on={{ onInput: () => save() }} _variant="switch" />');

		RenameCheckboxVariantToTagNameTask.getInstance('^5').run(tmpDir);

		assert.strictEqual(fs.readFileSync(tsxPath, 'utf8'), '<KolSwitch _on={{ onInput: () => save() }} />');
	});

	it('imports the dedicated components and keeps the checkbox import only while it is used', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const onlySwitch = path.join(tmpDir, 'switch.tsx');
		const mixed = path.join(tmpDir, 'mixed.tsx');
		fs.writeFileSync(onlySwitch, `import { KolButton, KolInputCheckbox } from '@public-ui/react';\n<KolInputCheckbox _label="Label" _variant="switch" />`);
		fs.writeFileSync(
			mixed,
			`import { KolInputCheckbox } from '@public-ui/react';\n<><KolInputCheckbox _label="Label" /><KolInputCheckbox _label="Label" _variant="button" /></>`,
		);

		RenameCheckboxVariantToTagNameTask.getInstance('^5').run(tmpDir);

		assert.strictEqual(fs.readFileSync(onlySwitch, 'utf8'), `import { KolButton, KolSwitch } from '@public-ui/react';\n<KolSwitch _label="Label" />`);
		assert.strictEqual(
			fs.readFileSync(mixed, 'utf8'),
			`import { KolInputCheckbox, KolToggleButton } from '@public-ui/react';\n<><KolInputCheckbox _label="Label" /><KolToggleButton _label="Label" /></>`,
		);
	});
});
