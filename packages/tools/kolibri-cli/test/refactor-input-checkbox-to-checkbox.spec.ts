import fs from 'fs';
import assert from 'node:assert';
import os from 'os';
import path from 'path';
import { ScssRenameBlockTask } from '../src/migrate/runner/tasks/common/ScssRenameBlockTask';
import { RenameTagNameKolInputCheckboxToKolCheckbox } from '../src/migrate/runner/tasks/v6/checkbox';
import { RenameCheckboxVariantToTagNameTask } from '../src/migrate/runner/tasks/v6/checkbox-variant';
import { v6Tasks } from '../src/migrate/runner/tasks/v6/index';

describe('RenameTagNameKolInputCheckboxToKolCheckbox', () => {
	it('runs after the variant task, so the default checkbox is renamed last', () => {
		const variantIndex = v6Tasks.findIndex((task) => task.getIdentifier() === 'kol-input-checkbox-rename-variant-to-dedicated-tag');
		const renameIndex = v6Tasks.findIndex((task) => task.getIdentifier() === 'rename-tag-name-kol-input-checkbox-to-kol-checkbox');
		const scssIndex = v6Tasks.findIndex((task) => task.getIdentifier() === 'kol-input-checkbox-rename-block-kol-checkbox');
		assert.ok(variantIndex >= 0 && renameIndex > variantIndex && scssIndex > variantIndex);
		assert.ok(RenameTagNameKolInputCheckboxToKolCheckbox.getTaskDependencies().includes(RenameCheckboxVariantToTagNameTask.getInstance('^5')));
	});

	it('renames the default checkbox tag in markup and keeps the deprecated variant attribute', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const htmlPath = path.join(tmpDir, 'sample.html');
		fs.writeFileSync(htmlPath, '<kol-input-checkbox _label="Label" _variant="default"></kol-input-checkbox>');

		RenameTagNameKolInputCheckboxToKolCheckbox.run(tmpDir);

		assert.strictEqual(fs.readFileSync(htmlPath, 'utf8'), '<kol-checkbox _label="Label" _variant="default"></kol-checkbox>');
	});

	it('renames the component in JSX files and its import', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const tsxPath = path.join(tmpDir, 'component.tsx');
		fs.writeFileSync(tsxPath, 'import { KolInputCheckbox } from \'@public-ui/react\';\nexport const Component = () => <KolInputCheckbox _label="Label" />;');

		RenameTagNameKolInputCheckboxToKolCheckbox.run(tmpDir);

		const content = fs.readFileSync(tsxPath, 'utf8');
		assert.ok(content.includes('import { KolCheckbox }'));
		assert.ok(content.includes('<KolCheckbox _label="Label" />'));
		assert.ok(!content.includes('KolInputCheckbox'));
	});

	it('renames the block of the field and the block of the inner label in stylesheets without mixing them', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const scssPath = path.join(tmpDir, 'theme.scss');
		fs.writeFileSync(
			scssPath,
			'.kol-input-checkbox { color: red; }\n.kol-input-checkbox__field-control--variant-switch { color: blue; }\n.kol-checkbox--checked .kol-checkbox__icon { color: green; }',
		);

		v6Tasks.filter((task) => task instanceof ScssRenameBlockTask).forEach((task) => task.run(tmpDir));

		assert.strictEqual(
			fs.readFileSync(scssPath, 'utf8'),
			'.kol-checkbox { color: red; }\n.kol-checkbox__field-control--variant-switch { color: blue; }\n.kol-checkbox-control--checked .kol-checkbox-control__icon { color: green; }',
		);
	});

	it('leaves the dedicated tags and other components untouched', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const htmlPath = path.join(tmpDir, 'sample.html');
		const source =
			'<kol-switch _label="Label"></kol-switch>\n<kol-toggle-button _label="Label"></kol-toggle-button>\n<kol-input-color _label="Label"></kol-input-color>';
		fs.writeFileSync(htmlPath, source);

		RenameTagNameKolInputCheckboxToKolCheckbox.run(tmpDir);

		assert.strictEqual(fs.readFileSync(htmlPath, 'utf8'), source);
	});

	it('migrates v5 markup together with the variant task in registration order', () => {
		const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		const htmlPath = path.join(tmpDir, 'sample.html');
		fs.writeFileSync(
			htmlPath,
			[
				'<kol-input-checkbox _label="Plain"></kol-input-checkbox>',
				'<kol-input-checkbox _label="Switch" _variant="switch"></kol-input-checkbox>',
				'<kol-input-checkbox _label="Button" _variant="button"></kol-input-checkbox>',
			].join('\n'),
		);

		RenameCheckboxVariantToTagNameTask.getInstance('^5').run(tmpDir);
		RenameTagNameKolInputCheckboxToKolCheckbox.run(tmpDir);

		assert.strictEqual(
			fs.readFileSync(htmlPath, 'utf8'),
			[
				'<kol-checkbox _label="Plain"></kol-checkbox>',
				'<kol-switch _label="Switch"></kol-switch>',
				'<kol-toggle-button _label="Button"></kol-toggle-button>',
			].join('\n'),
		);
	});
});
