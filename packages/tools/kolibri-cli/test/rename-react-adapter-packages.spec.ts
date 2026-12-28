import fs from 'fs';
import assert from 'node:assert';
import os from 'os';
import path from 'path';

import { RenameReactAdapterPackagesTask } from '../src/migrate/runner/tasks/v5/react-adapter';
import { POST_MESSAGES } from '../src/migrate/shares/reuse';

type Project = {
	installedAdapterPeerReact?: string;
	installedReact?: string;
	packageJson?: string;
	sources?: Record<string, string>;
};

describe('RenameReactAdapterPackagesTask', () => {
	const cwd = process.cwd();
	let tmpDir: string;

	const createProject = ({ installedAdapterPeerReact, installedReact, packageJson, sources = {} }: Project): void => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-react-'));
		if (installedAdapterPeerReact !== undefined) {
			const adapterDir = path.join(tmpDir, 'node_modules', '@public-ui', 'react');
			fs.mkdirSync(adapterDir, { recursive: true });
			fs.writeFileSync(
				path.join(adapterDir, 'package.json'),
				JSON.stringify({ name: '@public-ui/react', peerDependencies: { react: installedAdapterPeerReact } }),
			);
		}
		if (packageJson !== undefined) {
			fs.writeFileSync(path.join(tmpDir, 'package.json'), packageJson);
		}
		if (installedReact !== undefined) {
			const reactDir = path.join(tmpDir, 'node_modules', 'react');
			fs.mkdirSync(reactDir, { recursive: true });
			fs.writeFileSync(path.join(reactDir, 'package.json'), JSON.stringify({ name: 'react', version: installedReact }));
		}
		fs.mkdirSync(path.join(tmpDir, 'src'));
		Object.entries(sources).forEach(([file, content]) => fs.writeFileSync(path.join(tmpDir, 'src', file), content));
		process.chdir(tmpDir);
	};

	const runTask = (): void => RenameReactAdapterPackagesTask.getInstance('^5').run('src');
	const readFile = (file: string): string => fs.readFileSync(path.join(tmpDir, file), 'utf8');

	beforeEach(() => {
		POST_MESSAGES.clear();
	});

	afterEach(() => {
		process.chdir(cwd);
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('renames @public-ui/react to @public-ui/react-legacy in a React 18 project', () => {
		createProject({
			packageJson: [
				'{',
				'\t"name": "app",',
				'\t"dependencies": {',
				'\t\t"@public-ui/components": "4.1.0",',
				'\t\t"@public-ui/react": "4.1.0",',
				'\t\t"@public-ui/react-hook-form-adapter": "4.1.0",',
				'\t\t"react": "^18.3.1"',
				'\t}',
				'}',
				'',
			].join('\n'),
			sources: {
				'app.tsx': [
					"import { KolButton } from '@public-ui/react';",
					'import { setTagNameTransformer } from "@public-ui/react/dist";',
					"import { KolForm } from '@public-ui/react-hook-form-adapter';",
					"const lazy = () => import('@public-ui/react');",
					'',
				].join('\n'),
			},
		});

		runTask();

		assert.strictEqual(
			readFile('package.json'),
			[
				'{',
				'\t"name": "app",',
				'\t"dependencies": {',
				'\t\t"@public-ui/components": "4.1.0",',
				'\t\t"@public-ui/react-legacy": "4.1.0",',
				'\t\t"@public-ui/react-hook-form-adapter": "4.1.0",',
				'\t\t"react": "^18.3.1"',
				'\t}',
				'}',
				'',
			].join('\n'),
		);
		assert.strictEqual(
			readFile('src/app.tsx'),
			[
				"import { KolButton } from '@public-ui/react-legacy';",
				'import { setTagNameTransformer } from "@public-ui/react-legacy/dist";',
				"import { KolForm } from '@public-ui/react-hook-form-adapter';",
				"const lazy = () => import('@public-ui/react-legacy');",
				'',
			].join('\n'),
		);
		assert.ok([...POST_MESSAGES].some(({ message, type }) => type === 'warn' && message.includes('@public-ui/react-legacy')));
	});

	it('renames @public-ui/react-v19 to @public-ui/react in a React 19 project', () => {
		createProject({
			packageJson: JSON.stringify({ dependencies: { '@public-ui/react-v19': '4.1.0', react: '19.2.0' } }, null, 2),
			sources: {
				'app.tsx': "import { KolButton } from '@public-ui/react-v19';\n",
				'main.ts': "import { setTagNameTransformer } from '@public-ui/react';\n",
			},
		});

		runTask();

		assert.deepStrictEqual(JSON.parse(readFile('package.json')), { dependencies: { '@public-ui/react': '4.1.0', react: '19.2.0' } });
		assert.ok(!readFile('package.json').endsWith('\n'));
		assert.strictEqual(readFile('src/app.tsx'), "import { KolButton } from '@public-ui/react';\n");
		assert.strictEqual(readFile('src/main.ts'), "import { setTagNameTransformer } from '@public-ui/react';\n");
		assert.strictEqual(POST_MESSAGES.size, 0);
	});

	it('keeps @public-ui/react when the installed React version is 19, whatever the declared range', () => {
		createProject({
			installedReact: '19.2.0',
			packageJson: JSON.stringify({ dependencies: { '@public-ui/react': '5.0.0-beta.8', react: 'latest' } }),
			sources: { 'app.tsx': "import { KolButton } from '@public-ui/react';\n" },
		});

		runTask();

		assert.deepStrictEqual(JSON.parse(readFile('package.json')), { dependencies: { '@public-ui/react': '5.0.0-beta.8', react: 'latest' } });
		assert.strictEqual(readFile('src/app.tsx'), "import { KolButton } from '@public-ui/react';\n");
	});

	it('prefers the installed React version over the declared range', () => {
		createProject({
			installedReact: '19.2.0',
			packageJson: JSON.stringify({ dependencies: { '@public-ui/react': '5.0.0-beta.8', react: '>=18' } }),
			sources: { 'app.tsx': "import { KolButton } from '@public-ui/react';\n" },
		});

		runTask();

		assert.deepStrictEqual(JSON.parse(readFile('package.json')), { dependencies: { '@public-ui/react': '5.0.0-beta.8', react: '>=18' } });
		assert.strictEqual(readFile('src/app.tsx'), "import { KolButton } from '@public-ui/react';\n");
	});

	it('treats a project with an unknown React version as a React 18 project', () => {
		createProject({
			packageJson: JSON.stringify({ dependencies: { '@public-ui/react': '4.1.0', '@public-ui/react-v19': '4.1.0' } }),
			sources: {
				'legacy.tsx': "import { KolButton } from '@public-ui/react';\n",
				'modern.tsx': "import { KolButton } from '@public-ui/react-v19';\n",
			},
		});

		runTask();

		assert.deepStrictEqual(JSON.parse(readFile('package.json')), { dependencies: { '@public-ui/react-legacy': '4.1.0', '@public-ui/react': '4.1.0' } });
		assert.strictEqual(readFile('src/legacy.tsx'), "import { KolButton } from '@public-ui/react-legacy';\n");
		assert.strictEqual(readFile('src/modern.tsx'), "import { KolButton } from '@public-ui/react';\n");
	});

	it('keeps @public-ui/react when the installed adapter is the React 19 adapter, without a known React version', () => {
		createProject({
			installedAdapterPeerReact: '19.x',
			packageJson: JSON.stringify({ dependencies: { '@public-ui/react': '5.0.0' } }),
			sources: { 'app.tsx': "import { KolButton } from '@public-ui/react';\n" },
		});

		runTask();

		assert.deepStrictEqual(JSON.parse(readFile('package.json')), { dependencies: { '@public-ui/react': '5.0.0' } });
		assert.strictEqual(readFile('src/app.tsx'), "import { KolButton } from '@public-ui/react';\n");
	});

	it('renames @public-ui/react when the installed adapter is the React 18 adapter of KoliBri 4', () => {
		createProject({
			installedAdapterPeerReact: '16.x || 17.x || 18.x',
			packageJson: JSON.stringify({ dependencies: { '@public-ui/react': '4.1.0' } }),
			sources: { 'app.tsx': "import { KolButton } from '@public-ui/react';\n" },
		});

		runTask();

		assert.deepStrictEqual(JSON.parse(readFile('package.json')), { dependencies: { '@public-ui/react-legacy': '4.1.0' } });
		assert.strictEqual(readFile('src/app.tsx'), "import { KolButton } from '@public-ui/react-legacy';\n");
	});

	it('drops @public-ui/react-v19 when @public-ui/react already exists in the same section', () => {
		createProject({
			packageJson: JSON.stringify({ devDependencies: { '@public-ui/react': '4.1.0', '@public-ui/react-v19': '4.1.0', react: '19.2.0' } }),
		});

		runTask();

		assert.deepStrictEqual(JSON.parse(readFile('package.json')), { devDependencies: { '@public-ui/react': '4.1.0', react: '19.2.0' } });
	});

	it('leaves @public-ui/react-legacy untouched', () => {
		createProject({
			packageJson: JSON.stringify({ dependencies: { '@public-ui/react-legacy': '5.0.0-beta.8', react: '18.3.1' } }),
			sources: { 'app.tsx': "import { KolButton } from '@public-ui/react-legacy';\n" },
		});

		runTask();

		assert.deepStrictEqual(JSON.parse(readFile('package.json')), { dependencies: { '@public-ui/react-legacy': '5.0.0-beta.8', react: '18.3.1' } });
		assert.strictEqual(readFile('src/app.tsx'), "import { KolButton } from '@public-ui/react-legacy';\n");
		assert.strictEqual(POST_MESSAGES.size, 1);
	});

	it('renames the dependencies of a package.json with a UTF-8 BOM and keeps the BOM', () => {
		createProject({
			packageJson: '\uFEFF' + JSON.stringify({ dependencies: { '@public-ui/react': '4.1.0', react: '18.3.1' } }),
			sources: { 'app.tsx': "import { KolButton } from '@public-ui/react';\n" },
		});

		runTask();

		const content = readFile('package.json');
		assert.ok(content.startsWith('\uFEFF'));
		assert.deepStrictEqual(JSON.parse(content.slice(1)), { dependencies: { '@public-ui/react-legacy': '4.1.0', react: '18.3.1' } });
		assert.strictEqual(readFile('src/app.tsx'), "import { KolButton } from '@public-ui/react-legacy';\n");
	});

	it('renames nothing and reports an error when the package.json cannot be parsed', () => {
		const packageJson = '{ "dependencies": { "@public-ui/react": "4.1.0", } }';
		createProject({ packageJson, sources: { 'app.tsx': "import { KolButton } from '@public-ui/react-v19';\n" } });

		runTask();

		assert.strictEqual(readFile('package.json'), packageJson);
		assert.strictEqual(readFile('src/app.tsx'), "import { KolButton } from '@public-ui/react-v19';\n");
		assert.ok([...POST_MESSAGES].some(({ type }) => type === 'error'));
	});

	it('renames the source files without a package.json', () => {
		createProject({ sources: { 'app.jsx': "const { KolButton } = require('@public-ui/react-v19');\n" } });

		runTask();

		assert.strictEqual(readFile('src/app.jsx'), "const { KolButton } = require('@public-ui/react');\n");
	});
});
