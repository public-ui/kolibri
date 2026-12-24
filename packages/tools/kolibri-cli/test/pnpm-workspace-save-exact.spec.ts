import fs from 'fs';
import assert from 'node:assert';
import os from 'os';
import path from 'path';
import { PnpmWorkspaceSaveExactTask } from '../src/migrate/runner/tasks/common/PnpmWorkspaceSaveExactTask';

describe('PnpmWorkspaceSaveExactTask', () => {
	const cwd = process.cwd();
	const pathEnv = process.env.PATH;
	let project: string;

	/** Runs the task in a project with these files and a pnpm of this version, and returns the pnpm-workspace.yaml. */
	const run = (files: Record<string, string>, pnpmVersion = '12.23.0'): string | undefined => {
		const bin = path.join(project, '..', 'bin');
		fs.mkdirSync(bin, { recursive: true });
		fs.writeFileSync(path.join(bin, 'pnpm'), `#!/bin/sh\necho ${pnpmVersion}\n`, { mode: 0o755 });
		fs.writeFileSync(path.join(bin, 'pnpm.cmd'), `@echo ${pnpmVersion}\r\n`);
		Object.entries(files).forEach(([name, content]) => fs.writeFileSync(path.join(project, name), content));
		process.env.PATH = `${bin}${path.delimiter}${pathEnv}`;
		process.chdir(project);
		PnpmWorkspaceSaveExactTask.getInstance('*').run();
		const file = path.join(project, 'pnpm-workspace.yaml');
		return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : undefined;
	};

	beforeEach(() => {
		project = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-cli-')), 'project');
		fs.mkdirSync(project);
	});

	afterEach(() => {
		process.chdir(cwd);
		process.env.PATH = pathEnv;
	});

	it('adds the setting to an existing pnpm-workspace.yaml', () => {
		assert.strictEqual(run({ 'pnpm-lock.yaml': '', 'pnpm-workspace.yaml': 'shamefullyHoist: true' }), 'shamefullyHoist: true\nsaveExact: true\n');
	});

	it('keeps a value of the project', () => {
		assert.strictEqual(run({ 'pnpm-lock.yaml': '', 'pnpm-workspace.yaml': 'saveExact: false\n' }), 'saveExact: false\n');
	});

	it('creates the pnpm-workspace.yaml from pnpm 10 on, but not for pnpm 9', () => {
		assert.strictEqual(run({ 'pnpm-lock.yaml': '' }), 'saveExact: true\n');
		fs.rmSync(path.join(project, 'pnpm-workspace.yaml'));
		assert.strictEqual(run({}, '9.15.9'), undefined);
	});

	it('leaves projects of other package managers unchanged', () => {
		assert.strictEqual(run({ 'package-lock.json': '{}' }), undefined);
	});
});
