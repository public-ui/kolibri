import fs from 'fs';
import assert from 'node:assert';
import child_process from 'node:child_process';
import os from 'os';
import path from 'path';
import { AbstractTask } from '../src/migrate/runner/abstract-task';
import { TaskRunner } from '../src/migrate/runner/task-runner';
import { removedComponentTasks } from '../src/migrate/runner/tasks/common/removed-components';
import { v1Tasks } from '../src/migrate/runner/tasks/v1';
import { v3Tasks } from '../src/migrate/runner/tasks/v3';
import { SelectSingleValue } from '../src/migrate/runner/tasks/v3/select-value';
import { TableSortToCompareFn } from '../src/migrate/runner/tasks/v3/table-sort';
import { v4Tasks } from '../src/migrate/runner/tasks/v4';
import { FONTS, ImportIconFonts } from '../src/migrate/runner/tasks/v5/icon-fonts';
import { RemoveReactLoader } from '../src/migrate/runner/tasks/v5/react-loader';
import { ReplaceThemesMetaPackage } from '../src/migrate/runner/tasks/v5/themes';
import { RemoveTagNameKolTooltipWc } from '../src/migrate/runner/tasks/v5/tooltip';
import { formatPostMessage, POST_MESSAGES } from '../src/migrate/shares/reuse';

type Files = Record<string, string>;
type Json = { dependencies: Record<string, string>; scripts?: Record<string, string> };

const MAIN = `import { bootstrap } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/dist/loader';
import { BMF, DEFAULT, ECL_EC as EC, ECL_EU } from '@public-ui/themes';

void bootstrap([BMF, DEFAULT, EC, ECL_EU], () => { defineCustomElements(window, { transformTagName } as any); }, { theme: {} });
`;

describe('migration from version 1 to version 5', () => {
	const cwd = process.cwd();

	beforeEach(() => {
		process.chdir(fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-')));
		POST_MESSAGES.clear();
	});

	afterEach(() => {
		process.chdir(cwd);
		POST_MESSAGES.clear();
	});

	const migrate = (tasks: AbstractTask[], files: Files, targetVersion = '5.0.0'): { files: Files; messages: string } => {
		Object.entries(files).forEach(([file, content]) => {
			fs.mkdirSync(path.dirname(file), { recursive: true });
			fs.writeFileSync(file, content);
		});
		// The tasks are singletons, so each run starts from the pending state.
		tasks.forEach((task) => task.setStatus('pending'));
		const runner = new TaskRunner('.', targetVersion, '1.7.31', { migrate: { tasks: {} } });
		runner.registerTasks(tasks);
		runner.run();
		runner.report();
		return {
			files: Object.fromEntries(Object.keys(files).map((file) => [file, fs.readFileSync(file, 'utf8')])),
			messages: Array.from(POST_MESSAGES, formatPostMessage).join('\n'),
		};
	};
	const createPackageJson = (dependencies: Record<string, string>, scripts?: Record<string, string>) => JSON.stringify({ dependencies, scripts }, null, '\t');

	it('comments out the usages of the removed kol-tooltip-wc, so their texts stay', () => {
		const { files, messages } = migrate([RemoveTagNameKolTooltipWc], {
			'app.tsx': `import { KolButton, KolTooltipWc } from '@public-ui/react';

export const Help = () => <div><KolTooltipWc _label="Help" /></div>;
export const More = (show: boolean) => show && <KolTooltipWc _label="More" />;
`,
			'alias.tsx': `const KolTooltip = 'kol-tooltip-wc' as unknown as React.FC<{ _label: string }>;\n`,
			'index.html': `<p><kol-tooltip-wc _label="Help"></kol-tooltip-wc></p>\n`,
		});
		assert.strictEqual(
			files['app.tsx'],
			`import { KolButton } from '@public-ui/react';

export const Help = () => <div>{/* <KolTooltipWc _label="Help" /> */}</div>;
export const More = (show: boolean) => show && null /* <KolTooltipWc _label="More" /> */;
`,
		);
		assert.strictEqual(files['index.html'], `<p><!-- <kol-tooltip-wc _label="Help"></kol-tooltip-wc> --></p>\n`);
		assert.match(messages, /Its usages were commented out/);
		assert.strictEqual(files['alias.tsx'], `const KolTooltip = 'kol-tooltip-wc' as unknown as React.FC<{ _label: string }>;\n`);
		assert.match(messages, /"kol-tooltip-wc" is used as a text[^\n]*\n\s+alias\.tsx:1/);
	});
	it('replaces the themes meta package and comments out the themes without a successor in imports and lists', () => {
		const { files, messages } = migrate([ReplaceThemesMetaPackage], {
			'main.ts': MAIN,
			'package.json': createPackageJson({ '@public-ui/themes': '1.7.31' }),
		});
		assert.strictEqual(
			files['main.ts'],
			MAIN.replace(
				`import { BMF, DEFAULT, ECL_EC as EC, ECL_EU } from '@public-ui/themes';`,
				`import { DEFAULT } from '@public-ui/theme-default';\nimport { ECL_EC as EC, ECL_EU } from '@public-ui/theme-ecl';\n// No successor in KoliBri 5: import { BMF } from '@public-ui/themes';`,
			).replace('[BMF, DEFAULT, EC, ECL_EU]', '[/* BMF, */ DEFAULT, EC, ECL_EU]'),
		);
		assert.deepStrictEqual((JSON.parse(files['package.json']) as Json).dependencies, {
			'@public-ui/theme-default': '1.7.31',
			'@public-ui/theme-ecl': '1.7.31',
		});
		assert.match(messages, /commented out in the imports and lists: BMF\./);
		assert.match(messages, /^ {4}main\.ts:7$/m);
		assert.doesNotMatch(messages, /"@public-ui\/themes" is empty/);
	});

	it('keeps the import of a theme without a successor that is used outside of lists', () => {
		const source = `import { BMF } from '@public-ui/themes';
import { Custom, ITZBund } from '@public-ui/themes';

register([BMF, Custom, ITZBund]);
setTheme(Custom);
`;
		const { files, messages } = migrate([ReplaceThemesMetaPackage], { 'main.ts': source });
		assert.strictEqual(
			files['main.ts'],
			`// No successor in KoliBri 5: import { BMF } from '@public-ui/themes';
import { Custom } from '@public-ui/themes';
// No successor in KoliBri 5: import { ITZBund } from '@public-ui/themes';

register([/* BMF, */ Custom /* ITZBund, */]);
setTheme(Custom);
`,
		);
		assert.match(messages, /commented out in the imports and lists: BMF, ITZBund\./);
		assert.match(messages, / main\.ts:2$/m);
		assert.doesNotMatch(messages, / main\.ts:[13]$/m);
	});

	it('keeps the themes meta package for a target version below 5', () => {
		const { files } = migrate([ReplaceThemesMetaPackage], { 'main.ts': MAIN }, '4.0.0');
		assert.strictEqual(files['main.ts'], MAIN);
	});

	it('removes the loader from React applications only', () => {
		const run = (adapter: string) =>
			migrate([RemoveReactLoader], { 'main.ts': MAIN, 'package.json': createPackageJson({ [adapter]: '1.7.31' }) }).files['main.ts'];
		const output = run('@public-ui/react');
		assert.ok(output.includes('bootstrap([BMF, DEFAULT, EC, ECL_EU], [], { transformTagName,  theme: {} });'), output);
		assert.ok(!output.includes('defineCustomElements'), output);
		assert.strictEqual(run('@public-ui/vue'), MAIN);
	});

	it('imports the icon fonts and removes the links and copy scripts of the fonts KoliBri does not publish', () => {
		const { files, messages } = migrate([ReplaceThemesMetaPackage, ImportIconFonts], {
			'main.ts': MAIN,
			'package.json': createPackageJson(
				{ '@public-ui/components': '1.7.31', '@public-ui/themes': '1.7.31' },
				{
					prepare: 'npm-run-all prepare:*',
					'prepare:components': 'cpy "node_modules/@public-ui/components/assets/**/*" public/assets',
					'prepare:roboto': 'cpy "node_modules/@fontsource/roboto/**/*" public/assets/roboto',
					'prepare:themes': 'cpy "node_modules/@public-ui/themes/assets/**/*" public/assets',
				},
			),
			'public/index.html': [
				'<link rel="stylesheet" href="assets/codicons/codicon.css" />',
				'<link rel="stylesheet" href="assets/icofont/icofont.min.css" />',
				'<link rel="stylesheet" href="assets/roboto/roboto.css" />',
				'<link rel="stylesheet" href="assets/custom/style.css" />',
				'',
			].join('\n'),
			'webpack.config.js': '',
		});
		const json = JSON.parse(files['package.json']) as Json;
		['@public-ui/components/assets/kolicons/style.css', '@vscode/codicons/dist/codicon.css'].forEach((name) =>
			assert.ok(files['main.ts'].includes(`import '${name}';`), files['main.ts']),
		);
		assert.deepStrictEqual(Object.keys(json.dependencies), [
			'@public-ui/components',
			'@public-ui/theme-default',
			'@public-ui/theme-ecl',
			'@fortawesome/fontawesome-free',
			'@vscode/codicons',
		]);
		assert.deepStrictEqual(Object.keys(json.scripts ?? {}), ['prepare', 'prepare:components', 'prepare:roboto']);
		assert.strictEqual(
			files['public/index.html'],
			'<link rel="stylesheet" href="assets/roboto/roboto.css" />\n<link rel="stylesheet" href="assets/custom/style.css" />\n',
		);
		assert.match(messages, /removed from "public\/index\.html": codicons, icofont\./);
		assert.match(messages, / public\/index\.html:1$/m);
		assert.doesNotMatch(messages, / public\/index\.html:2$/m);
		assert.match(messages, /"file-loader"/);
	});

	it('keeps the links to font folders the project keeps itself', () => {
		child_process.execFileSync('git', ['init', '--quiet']);
		const { files } = migrate([ImportIconFonts], {
			'.gitignore': '/public/assets/icofont/\n',
			'main.ts': MAIN,
			'package.json': createPackageJson({ '@public-ui/components': '1.7.31' }),
			'public/assets/icofont/icofont.min.css': '',
			'public/assets/roboto/roboto.css': '',
			'public/index.html': '<link rel="stylesheet" href="assets/icofont/icofont.min.css" />\n<link rel="stylesheet" href="assets/roboto/roboto.css" />\n',
		});
		assert.strictEqual(files['public/index.html'], '<link rel="stylesheet" href="assets/roboto/roboto.css" />\n');

		// The task is a singleton; a second run without removed links must not repeat the note of the first one.
		POST_MESSAGES.clear();
		const { messages } = migrate([ImportIconFonts], { 'public/index.html': files['public/index.html'] });
		assert.doesNotMatch(messages, /Their links were removed/);
	});

	it('installs the font versions the theme packages require', () => {
		FONTS.forEach(({ peerDependency, themes }) => {
			themes.forEach((theme) => {
				const file = path.resolve(__dirname, '../../../themes', theme.replace('@public-ui/theme-', ''), 'package.json');
				const { peerDependencies } = JSON.parse(fs.readFileSync(file, 'utf8')) as { peerDependencies: Record<string, string> };
				if (peerDependency) {
					assert.strictEqual(peerDependencies[peerDependency.name], peerDependency.version, theme);
				}
			});
		});
	});

	it('replaces the list in the value of a single kol-select and reports the callbacks', () => {
		const { files, messages } = migrate([SelectSingleValue], {
			'select.tsx': `<><KolSelect _value={[theme]} />
<KolSelect _multiple _value={[theme]} _on={{ onChange }} />
<KolSelect _on={{ onChange }} _value={[]} /></>`,
		});
		assert.strictEqual(
			files['select.tsx'],
			`<><KolSelect _value={theme} />
<KolSelect _multiple _value={[theme]} _on={{ onChange }} />
<KolSelect _on={{ onChange }} _value={[]} /></>`,
		);
		assert.strictEqual(messages.match(/ select\.tsx:3$/gm)?.length, 2);
		assert.doesNotMatch(messages, /select\.tsx:2/);
	});

	it('unwraps the casts of the value to a list in the callbacks of a single kol-select', () => {
		const { files, messages } = migrate([SelectSingleValue], {
			'callbacks.tsx': `const handleChange = (_event: Event, value: unknown) => {
	setTheme((value as [string])[0]);
	setLength((value as [string])[0].length);
};
function handleInput(_event: Event, values: unknown) {
	const [district] = values as [District];
	setDistrict(district);
}
export const Form = () => (
	<>
		<KolSelect _on={{ onChange: handleChange, onInput: handleInput }} />
		<KolSelect _on={{ onBlur: () => setTouched(true), onChange: (_event, values: unknown) => { const [item] = values as [Item]; setItem(item); } }} />
		<KolSelect _on={{ onChange: (_event, value: unknown) => setList(value as string[]) }} />
		<KolSelect _on={{ onChange: (_event, value: unknown) => setRaw(value) }} />
		<KolSelect _on={{ onChange: imported }} />
	</>
);`,
		});
		assert.strictEqual(
			files['callbacks.tsx'],
			`const handleChange = (_event: Event, value: unknown) => {
	setTheme(value as string);
	setLength((value as string).length);
};
function handleInput(_event: Event, values: unknown) {
	const district = values as District;
	setDistrict(district);
}
export const Form = () => (
	<>
		<KolSelect _on={{ onChange: handleChange, onInput: handleInput }} />
		<KolSelect _on={{ onBlur: () => setTouched(true), onChange: (_event, values: unknown) => { const item = values as Item; setItem(item); } }} />
		<KolSelect _on={{ onChange: (_event, value: unknown) => setList(value as string[]) }} />
		<KolSelect _on={{ onChange: (_event, value: unknown) => setRaw(value) }} />
		<KolSelect _on={{ onChange: imported }} />
	</>
);`,
		);
		assert.deepStrictEqual(messages.match(/ callbacks\.tsx:\d+$/gm), [' callbacks.tsx:13', ' callbacks.tsx:14', ' callbacks.tsx:15']);
	});

	it('keeps the callbacks a kol-select with _multiple shares and resolves names in the scope of the tag', () => {
		const source = `const handleShared = (_event: Event, value: unknown) => setShared((value as [string])[0]);
export const First = () => {
	const handleChange = (_event: Event, value: unknown) => setFirst((value as [string])[0]);
	return <KolSelect _on={{ onChange: handleChange }} />;
};
export const Second = () => {
	const handleChange = (_event: Event, value: unknown) => setSecond(value as string[]);
	return (
		<>
			<KolSelect _on={{ onChange: handleChange }} />
			<KolSelect _on={{ onChange: handleShared }} />
			<KolSelect _multiple _on={{ onChange: handleShared }} />
		</>
	);
};`;
		const { files, messages } = migrate([SelectSingleValue], { 'scopes.tsx': source });
		assert.strictEqual(files['scopes.tsx'], source.replace('setFirst((value as [string])[0])', 'setFirst(value as string)'));
		assert.deepStrictEqual(messages.match(/ scopes\.tsx:\d+$/gm), [' scopes.tsx:10', ' scopes.tsx:11']);
	});

	it('converts sort to compareFn and reports the functions it cannot convert', () => {
		const { files, messages } = migrate([TableSortToCompareFn], {
			'table.tsx': `const HEADERS: KoliBriTableHeaders = { horizontal: [[
{ label: 'A', key: 'a', sort: (data) => { return data.sort((a, b) => a.a - b.a); } },
{ label: 'B', key: 'b', sort: (data: Row[]) => data.sort((a, b) => a.b - b.b) },
{ label: 'C', key: 'c', sort: customSort },
{ label: 'D', sort: (data) => data.sort((a, b) => a.d - b.d) },
]] };`,
		});
		assert.ok(files['table.tsx'].includes("key: 'a', compareFn: (a, b) => a.a - b.a }"), files['table.tsx']);
		assert.ok(files['table.tsx'].includes("key: 'b', compareFn: ((a: Row, b: Row) => a.b - b.b) as unknown as ("), files['table.tsx']);
		assert.match(messages, / table\.tsx:4$/m);
		assert.match(messages, / table\.tsx:5$/m);
		assert.doesNotMatch(messages, /table\.tsx:[23]/);
	});

	it('reports the usages of removed components without changing them', () => {
		const input = `import { ToasterService } from '@public-ui/components';
import { KolLogo } from '@public-ui/react';
const logo = <KolLogo _org="BMF" />;`;
		const { files, messages } = migrate(removedComponentTasks, { 'logo.tsx': input, 'logo.html': '<kol-logo></kol-logo>\n<kol-logout></kol-logout>' });
		assert.strictEqual(files['logo.tsx'], input);
		[/ logo\.tsx:1$/m, / logo\.tsx:2$/m, / logo\.tsx:3$/m, / logo\.html:1$/m].forEach((position) => assert.match(messages, position));
		assert.doesNotMatch(messages, /logo\.html:2/);
	});

	it('removes the properties later versions do not support', () => {
		const { files } = migrate([...v1Tasks, ...v4Tasks], {
			'component.tsx': `<><KolNav _label="A" _ariaCurrentValue="page" _orientation="vertical" />
<KolPagination _label="A" _variant="primary" />
<KolTableStateful _label="A" _minWidth="1px" />
<KolTableStateless _label="A" _minWidth="1px" /></>`,
		});
		assert.strictEqual(files['component.tsx'].match(/data-removed-_(ariaCurrentValue|orientation|variant|minWidth)=/g)?.length, 5, files['component.tsx']);
	});

	it('migrates the bindings of Angular templates', () => {
		const { files } = migrate([...v1Tasks, ...v3Tasks], {
			'button.html': '<kol-button [_ariaCurrent]="a > b" [_icon]="icon" [_iconOnly]="true" [_label]="label"></kol-button>',
			'input.html': '<kol-input-text [_error]="error" [_label]="label"></kol-input-text>',
		});
		assert.deepStrictEqual(files, {
			'button.html': '<kol-button [attr.data-removed-_ariaCurrent]="a > b" [_icons]="icon" [_hideLabel]="true" [_label]="label"></kol-button>',
			'input.html': `<kol-input-text [_msg]="error ? { _type: 'error', _description: error } : undefined" [_label]="label"></kol-input-text>`,
		});
	});

	it('migrates the inline templates of Angular together with the imports', () => {
		const createComponent = (modal: string, template: string) =>
			`import { ${modal} } from '@public-ui/angular-v20';\n@Component({ imports: [${modal}], template: \`\n${template}\n\` })\nexport class App { @ViewChild(${modal}) modal!: ${modal}; }\n`;
		const { files } = migrate([...v1Tasks, ...v3Tasks, ...v4Tasks], {
			'app.component.ts': createComponent(
				'KolModal',
				'<kol-button [_icon]="icon" [_label]="false"></kol-button><kol-modal _label="A" (kolClose)="close()"><kol-card _label="B"><p slot="content"></p></kol-card></kol-modal>',
			),
			'own.ts': `import { KolModal } from './own-modal';\nexport const modal = KolModal;\n`,
		});
		assert.deepStrictEqual(files, {
			'app.component.ts': createComponent(
				'KolDialog',
				`<kol-button [_icons]="icon" [_label]="''"></kol-button><kol-dialog _label="A" (close)="close()"><kol-card _label="B"><p slot=""></p></kol-card></kol-dialog>`,
			),
			'own.ts': `import { KolModal } from './own-modal';\nexport const modal = KolModal;\n`,
		});
	});

	it('migrates the JSX of .js files', () => {
		const { files } = migrate([...v1Tasks, ...v3Tasks, ...v4Tasks], {
			'app.js': `import { KolButton, KolModal } from '@public-ui/react';\nexport const App = () => <KolModal _label="A"><KolButton _icon="a" _iconOnly _label="B" /></KolModal>;\n`,
		});
		assert.strictEqual(
			files['app.js'],
			`import { KolButton, KolDialog } from '@public-ui/react';\nexport const App = () => <KolDialog _label="A"><KolButton _icons="a" _hideLabel _label="B" /></KolDialog>;\n`,
		);
	});

	it('converts the width of table header cells and reports what has no successor', () => {
		const createCode = (width: string) => `import { KolModal, KolTable } from '@public-ui/react';
const headers = { horizontal: [[{ label: 'A', width: ${width} }, { label: 'B', width: '10em' }, { asTd: true, label: 'C' }]] };
const open = () => { ref.current._activeElement = button; };
const style = { width: '20px' };
`;
		const { files, messages } = migrate([...v3Tasks, ...v4Tasks], { 'table.tsx': createCode(`'150px'`) });
		assert.strictEqual(files['table.tsx'], createCode('150').replace('KolModal', 'KolDialog'));
		assert.match(messages, /"width" as a number[^]*?table\.tsx:2/);
		assert.match(messages, /"asTd"[^]*?table\.tsx:2/);
		assert.match(messages, /"_activeElement"[^]*?table\.tsx:3/);
	});

	it('reports the imports of the KoliBriModule', () => {
		const { messages } = migrate(v3Tasks, { 'app.module.ts': `import { KoliBriModule } from '@public-ui/angular-v17';\n` });
		assert.match(messages, /"KoliBriModule"[^]*?app\.module\.ts:1/);
	});

	it('renames the events and the slots in templates', () => {
		const { files } = migrate([...v1Tasks, ...v4Tasks], {
			'a.html':
				'<kol-card _label="A"><br><div slot="content"><my-card><p slot="content"></p></my-card></div></kol-card>\n<kol-button _label="A" (kolClick)="open()"></kol-button>',
			'b.vue': '<template><kol-button _label="A" @kolClick="open" v-on:kolFocus.once="focus" /></template>',
		});
		assert.deepStrictEqual(files, {
			'a.html':
				'<kol-card _label="A"><br><div slot=""><my-card><p slot="content"></p></my-card></div></kol-card>\n<kol-button _label="A" (click)="open()"></kol-button>',
			'b.vue': '<template><kol-button _label="A" @click="open" v-on:focus.once="focus" /></template>',
		});
	});

	it('renames the tag names in scripts and style sheets', () => {
		const { files, messages } = migrate(v4Tasks, {
			'a.ts': `const modal: HTMLKolModalElement | null = document.querySelector('.kol-modal > kol-modal');\ncy.get('kol-modal');\n`,
			'b.scss': `/* kol-modal */\n.kol-modal kol-modal, kol-modal-own { color: red; }\n@include kol-modal;\n`,
		});
		assert.deepStrictEqual(files, {
			'a.ts': `const modal: HTMLKolDialogElement | null = document.querySelector('.kol-modal > kol-dialog');\ncy.get('kol-modal');\n`,
			'b.scss': `/* kol-modal */\n.kol-modal kol-dialog, kol-modal-own { color: red; }\n@include kol-modal;\n`,
		});
		assert.match(messages, /remaining usages of the old name:\n\s+a\.ts:2$/);
	});
});
