import fs from 'fs';
import assert from 'node:assert';
import os from 'os';
import path from 'path';

import { getPreflightHints } from '../src/migrate/preflight';
import { createReport } from '../src/migrate/report';
import { POST_MESSAGES } from '../src/migrate/shares/reuse';
import { findLines } from '../src/migrate/shares/script';

const COMPONENTS = {
	'node_modules/@public-ui/components/dist/types/components.d.ts': `declare namespace LocalJSX {
	interface KolInputText { "_hideLabel"?: boolean; "_label": string; "_on"?: object }
	interface KolInputTextAttributes { "_label": string }
}`,
	'node_modules/@public-ui/components/package.json': '{ "version": "5.0.0" }',
};

describe('migration report and preflight', () => {
	const cwd = process.cwd();

	const createProject = (files: Record<string, string>): void => {
		const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-'));
		Object.entries(files).forEach(([name, content]) => {
			fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
			fs.writeFileSync(path.join(dir, name), content);
		});
		process.chdir(dir);
	};

	const getReport = (): string => createReport({ baseDir: 'src', currentVersion: '3.0.0', targetVersion: '5.0.0' });

	beforeEach(() => POST_MESSAGES.clear());

	afterEach(() => {
		process.chdir(cwd);
		POST_MESSAGES.clear();
	});

	it('lists the positions the API of the target version does not cover', () => {
		createProject({
			...COMPONENTS,
			'src/a.tsx': `import { KolGone, KolInputText as Input } from '@public-ui/react';
import { KolOwn } from './own';
const a = [<Input _label="A" _hideLabel />, <Input {...props} />, <KolOwn _any />];
const b = <Input _label="B" _hide-label data-removed-_id="b" _on={{ onInput: () => {} }} _old />;
const c = <Input />;
const d = <KolGone />;`,
			'src/b.html': `<!-- <kol-gone></kol-gone> -->
<kol-input-text _label="a > b" _hide-label></kol-input-text>
<kol-input-text [_label]="label" _old></kol-input-text>`,
			'src/c.vue': '<template>\n<KolInputText :_label="label" />\n<kol-input-text v-bind="props" />\n<kol-input-text />\n</template>',
		});
		POST_MESSAGES.add({ message: 'The command "x" failed', type: 'error' });
		const report = getReport();

		assert.deepStrictEqual(report.match(/^## .*/gm), [
			'## Errors (1)',
			'## Unknown components (1)',
			'## Unknown properties (3)',
			'## Missing required properties (2)',
			'## Marked code (1)',
		]);
		assert.deepStrictEqual(
			Array.from(report.matchAll(/^- `(.*?)`: `(.*?)`.*?(?:`(_.*?)`|\.)/gm), ([, position, name, property]) => [position, name, property]),
			[
				['src/a.tsx:6', 'KolGone', undefined],
				['src/a.tsx:4', 'KolInputText', '_hide-label'],
				['src/a.tsx:4', 'KolInputText', '_old'],
				['src/b.html:3', 'kol-input-text', '_old'],
				['src/a.tsx:5', 'KolInputText', '_label'],
				['src/c.vue:4', 'kol-input-text', '_label'],
				['src/a.tsx:4', 'data-removed-_id', undefined],
			],
		);
		assert.deepStrictEqual(
			new Set(Array.from(report.matchAll(/\[documentation\]\((.*?)\)/g), ([, url]) => url)),
			new Set(['https://github.com/public-ui/kolibri/blob/develop/docs/BREAKING_CHANGES.v5.md', 'https://public-ui.github.io/docs/components/input-text']),
		);
		assert.ok(report.includes('BREAKING_CHANGES.v4.md'));
	});

	it('lists missing exports, commented-out components and the elements of inline templates', () => {
		createProject({
			...COMPONENTS,
			'node_modules/@public-ui/components/dist/types/index.d.ts': `export * from './kolibri';`,
			'node_modules/@public-ui/components/dist/types/kolibri.d.ts': 'export type Known = string;',
			'node_modules/@public-ui/components/package.json': '{ "exports": { ".": {}, "./assets/*": {} }, "version": "5.0.0" }',
			'src/a.tsx': `import type { AlertType, Known } from '@public-ui/components';
import type { HeadingLevel } from '@public-ui/components/dist/types/heading-level';
import '@public-ui/components/assets/a.css';
const a = <div>{/* <KolInputText
	_old /> */}</div>;`,
			'src/b.component.ts': '@Component({ template: `\n<kol-input-text [_label]="label" _old></kol-input-text>` })\nexport class B {}',
		});
		const report = getReport();

		assert.deepStrictEqual(report.match(/^## .*/gm), ['## Unknown properties (1)', '## Missing exports (2)', '## Commented-out code (1)']);
		assert.deepStrictEqual(
			Array.from(report.matchAll(/^- `(.*?)`: `(.*?)`/gm), ([, position, name]) => [position, name]),
			[
				['src/b.component.ts:2', 'kol-input-text'],
				['src/a.tsx:1', '@public-ui/components'],
				['src/a.tsx:2', '@public-ui/components/dist/types/heading-level'],
				['src/a.tsx:4', 'KolInputText'],
			],
		);
	});

	it('keeps the flags of the expression when searching lines', () => {
		createProject({ 'src/a.html': '<b>\n<KOL-LINK>\n<kol-link><kol-link>' });
		assert.deepStrictEqual(findLines('src/a.html', /<kol-link>/i), ['src/a.html:2', 'src/a.html:3']);
	});

	it('names the React adapter and the font loaders of Webpack before the migration', () => {
		const getHints = (react: string, devDependencies = {}) => {
			createProject({ 'package-lock.json': '{}', 'package.json': JSON.stringify({ dependencies: { react }, devDependencies }) });
			return getPreflightHints('5.0.0').join('\n');
		};
		assert.match(getHints('^18.2.0'), /@public-ui\/react-legacy/);
		assert.match(getHints('17.0.2'), /React 17 is not supported/);
		assert.strictEqual(getHints('19.0.0'), 'React 19 needs "@public-ui/react".');
		assert.match(getHints('19.0.0', { 'file-loader': '6.2.0' }), /asset\/resource/);
	});

	it('names the Angular adapters without a version 5 before the migration', () => {
		const getHints = (name: string) => {
			createProject({ 'package-lock.json': '{}', 'package.json': JSON.stringify({ dependencies: { [name]: '3.1.6' } }) });
			return getPreflightHints('5.0.0').join('\n');
		};
		assert.match(getHints('@public-ui/angular-v19'), /"@public-ui\/angular-v19" has no version 5/);
		assert.strictEqual(getHints('@public-ui/angular-v21'), '');
	});

	it('lists the unknown properties of a spread', () => {
		createProject({
			...COMPONENTS,
			'src/a.tsx': `import { KolInputText } from '@public-ui/react';
const props = {
	_icon: 'a',
	_label: 'A',
};
const a = [<KolInputText {...props} {...{ _old: true }} />, <KolInputText {...props} />];
const b = ({ other }) => <KolInputText {...other} />;`,
		});
		assert.deepStrictEqual(
			Array.from(getReport().matchAll(/^- `(.*?)`: .*?`(_.*?)`/gm), ([, position, property]) => [position, property]),
			[
				['src/a.tsx:3', '_icon'],
				['src/a.tsx:6', '_old'],
			],
		);
	});

	it('lists the values the target version ignores', () => {
		createProject({
			...COMPONENTS,
			'node_modules/@public-ui/components/dist/types/components.d.ts': `import { Type } from './type';
export declare namespace LocalJSX {
	interface KolAlert { "_level"?: 0 | 1; "_type"?: Type; "_text"?: string }
}`,
			'node_modules/@public-ui/components/dist/types/type.d.ts': `export declare const types: readonly ['error', 'info']; export type Type = (typeof types)[number];`,
			'src/a.html': `<kol-alert _type="nope" _level="1" _text="nope"></kol-alert>
<kol-alert _type="info" _level="9"></kol-alert>
<kol-alert [_type]="type" _level="{{ level }}"></kol-alert>`,
			'src/b.tsx': `import { KolAlert } from '@public-ui/react';
const a = [<KolAlert _type="error" _level={1} />, <KolAlert _type={type} _level={9} />];`,
		});
		const report = getReport();
		assert.deepStrictEqual(report.match(/^## .*/gm), ['## Invalid values (3)']);
		assert.deepStrictEqual(
			Array.from(report.matchAll(/^- `(.*?)`: .*?"(.*?)".*?`(_.*?)`/gm), ([, position, value, property]) => [position, property, value]),
			[
				['src/a.html:1', '_type', 'nope'],
				['src/a.html:2', '_level', '9'],
				['src/b.tsx:2', '_level', '9'],
			],
		);
	});
});
