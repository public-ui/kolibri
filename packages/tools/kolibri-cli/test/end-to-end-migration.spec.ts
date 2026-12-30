import child_process from 'child_process';
import fs from 'fs';
import assert from 'node:assert';
import os from 'os';
import path from 'path';

const CLI = path.resolve(__dirname, '..');
const FIXTURE = path.join(__dirname, 'fixtures/v1-react');
const MODULES = path.join(CLI, 'node_modules');
/** The workspace already has the components of version 6, but its packages still carry the last published version. */
const TARGET_VERSION = '6.0.0';

/** Stands in for the package manager, because the versions of the workspace are not published yet. */
const PNPM_STUB = `const fs = require('fs');
const args = process.argv.slice(2).join(' ');
fs.appendFileSync(process.env.PNPM_CALLS, args + '\\n');
if (args === 'config get minimumReleaseAge') console.log('1440');`;

const run = (cwd: string, args: string[], env: NodeJS.ProcessEnv = process.env): string => {
	const { status, stderr, stdout } = child_process.spawnSync(process.execPath, args, { cwd, encoding: 'utf8', env, maxBuffer: Infinity });
	assert.strictEqual(status, 0, `${args.join(' ')}\n${stdout}\n${stderr}`);
	return stdout;
};

/** Content of all files by their path, without the linked packages. */
const readFiles = (dir: string): Record<string, string> =>
	Object.fromEntries(
		fs
			.readdirSync(dir, { recursive: true, withFileTypes: true })
			.filter((entry) => entry.isFile() && !/[\\/](\.git|node_modules)([\\/]|$)/.test(entry.parentPath))
			.map((entry) => path.join(entry.parentPath, entry.name))
			.map((file) => [path.relative(dir, file).split(path.sep).join('/'), fs.readFileSync(file, 'utf8')]),
	);

/** Links the content of a folder, except for the named entries. */
const linkEntries = (from: string, to: string, except: string[] = []): void =>
	fs
		.readdirSync(from)
		.filter((name) => !name.startsWith('.') && !except.includes(name))
		.forEach((name) => fs.symlinkSync(fs.realpathSync(path.join(from, name)), path.join(to, name), 'junction'));

/** Provides the components of the workspace under the target version, which the CLI looks for to check the result. */
const linkComponents = (scope: string): void => {
	const source = fs.realpathSync(path.join(MODULES, '@public-ui/components'));
	const target = path.join(scope, 'components');
	fs.mkdirSync(target);
	linkEntries(source, target, ['node_modules', 'package.json']);
	const packageJson = JSON.parse(fs.readFileSync(path.join(source, 'package.json'), 'utf8')) as object;
	fs.writeFileSync(path.join(target, 'package.json'), JSON.stringify({ ...packageJson, version: TARGET_VERSION }));
};

describe('end-to-end migration of a KoliBri 1 project', function () {
	this.timeout(120_000);

	let root: string;
	let project: string;
	let env: NodeJS.ProcessEnv;

	const migrate = (...options: string[]) =>
		run(
			project,
			[path.join(CLI, 'dist/index.js'), 'migrate', 'src', '--overwrite-current-version', '1.7.31', '--overwrite-target-version', TARGET_VERSION, ...options],
			env,
		);

	before(() => {
		root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-e2e-')));
		project = path.join(root, 'project');
		fs.cpSync(FIXTURE, project, { recursive: true });
		fs.writeFileSync(path.join(project, 'pnpm-lock.yaml'), '');
		const modules = path.join(project, 'node_modules');
		fs.mkdirSync(path.join(modules, '.bin'), { recursive: true });
		linkEntries(MODULES, modules, ['@public-ui']);
		const scope = path.join(modules, '@public-ui');
		fs.mkdirSync(scope);
		linkEntries(path.join(MODULES, '@public-ui'), scope, ['components']);
		linkComponents(scope);
		child_process.execFileSync('git', ['init', '--quiet'], { cwd: project });
		// Generated code that Git ignores, which the migration must leave alone.
		fs.writeFileSync(path.join(project, '.gitignore'), '/src/generated/\n');
		fs.mkdirSync(path.join(project, 'src/generated'));
		fs.copyFileSync(path.join(project, 'src/Form.tsx'), path.join(project, 'src/generated/Form.tsx'));

		const bin = path.join(root, 'bin');
		fs.mkdirSync(bin);
		fs.writeFileSync(path.join(bin, 'pnpm.js'), PNPM_STUB);
		fs.writeFileSync(path.join(bin, 'prettier.js'), `require(${JSON.stringify(path.join(MODULES, 'prettier/bin/prettier.cjs'))});`);
		// Leads out of the project by a relative path, like the launchers pnpm creates in a workspace.
		fs.writeFileSync(path.join(modules, '.bin/prettier'), `#!/bin/sh\nexec "${process.execPath}" "$(dirname "$0")/../../../bin/prettier.js" "$@"\n`, {
			mode: 0o755,
		});
		fs.writeFileSync(path.join(modules, '.bin/prettier.cmd'), `@"${process.execPath}" "%~dp0..\\..\\..\\bin\\prettier.js" %*\r\n`);
		fs.writeFileSync(path.join(bin, 'pnpm'), `#!/bin/sh\nexec "${process.execPath}" "${path.join(bin, 'pnpm.js')}" "$@"\n`, { mode: 0o755 });
		fs.writeFileSync(path.join(bin, 'pnpm.cmd'), `@"${process.execPath}" "${path.join(bin, 'pnpm.js')}" %*\r\n`);
		env = { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, PNPM_CALLS: path.join(root, 'pnpm-calls') };
	});

	after(() => fs.rmSync(root, { force: true, recursive: true }));

	it('shows the changes and the report in a dry run without touching the project', () => {
		const files = readFiles(project);
		const output = migrate('--dry-run');

		assert.deepStrictEqual(readFiles(project), files);
		assert.doesNotMatch(fs.readFileSync(env.PNPM_CALLS as string, 'utf8'), /install/);
		assert.match(output, /minimumReleaseAge/);
		assert.match(output, /^\+.*<KolTableStateful/m);
		assert.match(output, /Modified files have been formatted/);
		assert.match(output, /^# KoliBri migration report$/m);
		assert.doesNotMatch(output, /generated\/Form\.tsx/);
	});

	it('migrates the project, which then compiles and builds', () => {
		migrate('--ignore-uncommitted-changes');

		assert.match(fs.readFileSync(env.PNPM_CALLS as string, 'utf8'), /^install$/m);
		const report = fs.readFileSync(path.join(project, 'kolibri-migration.md'), 'utf8');
		assert.ok(report.includes(`were checked against version ${TARGET_VERSION}.`), report);
		assert.doesNotMatch(report, /^## (Errors|Unknown|Missing)/m, report);
		assert.strictEqual(fs.readFileSync(path.join(project, 'src/generated/Form.tsx'), 'utf8'), fs.readFileSync(path.join(FIXTURE, 'src/Form.tsx'), 'utf8'));
		fs.rmSync(path.join(project, 'src/generated'), { recursive: true });

		run(project, [path.join(MODULES, 'typescript/bin/tsc'), '--project', project]);
		run(project, [path.join(MODULES, 'vite/bin/vite.js'), 'build']);
		assert.ok(fs.existsSync(path.join(project, 'dist/index.html')));
	});
});
