#!/usr/bin/env node
/**
 * Tests the unpack mechanics and the CLI surface of create-kolibri: dotfile renames, version
 * pinning, project naming, flag handling and the template registry.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { getTemplate, templateNames, templates } from '../dist/templates.js';
import { unpackTemplate } from '../dist/unpack.js';

const VERSION = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
const cli = new URL('../dist/index.js', import.meta.url).pathname;

const createWorkspace = () => mkdtempSync(path.join(tmpdir(), 'create-kolibri-test-'));

test('every registered template unpacks with renamed dotfiles and pinned versions', () => {
	for (const name of templateNames()) {
		const workspace = createWorkspace();
		const target = path.join(workspace, 'app');

		unpackTemplate(name, target, VERSION, 'My App!');

		assert.ok(existsSync(path.join(target, '.gitignore')), `${name}: .gitignore`);
		assert.ok(existsSync(path.join(target, 'pnpm-workspace.yaml')), `${name}: pnpm-workspace.yaml`);
		assert.ok(!existsSync(path.join(target, '_gitignore')), `${name}: no underscore files left`);

		const pkg = JSON.parse(readFileSync(path.join(target, 'package.json'), 'utf8'));
		assert.equal(pkg.name, 'my-app', `${name}: slugified project name`);
		assert.equal(pkg.version, '0.0.0', `${name}: version reset`);
		for (const section of ['dependencies', 'devDependencies']) {
			for (const [dependency, spec] of Object.entries(pkg[section] ?? {})) {
				if (dependency.startsWith('@public-ui/')) {
					assert.equal(spec, VERSION, `${name}: ${dependency} pinned`);
				}
			}
		}
		assert.ok(templateNames().includes(name));
		rmSync(workspace, { recursive: true, force: true });
	}
});

test('unpacking an unknown template fails', () => {
	assert.throws(() => unpackTemplate('does-not-exist', path.join(createWorkspace(), 'app'), VERSION, 'app'), /Unknown template/);
});

test('the registry holds exactly the registered templates with unique names', () => {
	assert.deepEqual(templateNames().sort(), [
		'angular',
		'astro',
		'express',
		'html',
		'nextjs',
		'nuxt',
		'preact',
		'react',
		'react-hook-form',
		'react-router',
		'solid',
		'svelte',
		'theme',
		'vue',
	]);
	assert.equal(new Set(templates.map((entry) => entry.name)).size, templates.length);
	assert.ok(templates.every((entry) => getTemplate(entry.name) === entry));
});

test('--help exits successfully and documents every template', () => {
	const result = spawnSync(process.execPath, [cli, '--help'], { encoding: 'utf8' });
	assert.equal(result.status, 0);
	for (const name of templateNames()) {
		assert.ok(result.stdout.includes(name), `help mentions ${name}`);
	}
});

test('--version prints the package version', () => {
	const result = spawnSync(process.execPath, [cli, '--version'], { encoding: 'utf8' });
	assert.equal(result.status, 0);
	assert.equal(result.stdout.trim(), VERSION);
});

test('an unknown template name fails with the list of known names', () => {
	const result = spawnSync(process.execPath, [cli, 'app', '--template', 'unknown'], { encoding: 'utf8' });
	assert.equal(result.status, 1);
	assert.ok(result.stderr.includes('Unknown template "unknown"'));
	assert.ok(result.stderr.includes('react'));
});

test('unpacking into a non-empty directory requires --force', () => {
	const workspace = createWorkspace();
	const target = path.join(workspace, 'app');
	mkdirSync(target, { recursive: true });
	writeFileSync(path.join(target, 'keep.txt'), '');

	const blocked = spawnSync(process.execPath, [cli, 'app', '--template', 'html'], { cwd: workspace, encoding: 'utf8' });
	assert.equal(blocked.status, 1);
	assert.ok(blocked.stderr.includes('not empty'));
	assert.ok(existsSync(path.join(target, 'keep.txt')), 'the occupied directory stays untouched');

	const forced = spawnSync(process.execPath, [cli, 'app', '--template', 'html', '--force'], { cwd: workspace, encoding: 'utf8' });
	assert.equal(forced.status, 0);
	assert.ok(existsSync(path.join(target, 'app', 'main.js')));
	rmSync(workspace, { recursive: true, force: true });
});

test('unpacking works from an installed package inside node_modules', () => {
	// The installed CLI resolves its templates inside the node_modules directory it lives in:
	// the build-output filter must match against the template-relative path, otherwise every
	// file is excluded and the target stays empty.
	const workspace = createWorkspace();
	const installed = path.join(workspace, 'node_modules', 'create-kolibri');
	mkdirSync(path.join(installed, 'templates'), { recursive: true });
	const packageRoot = new URL('..', import.meta.url).pathname;
	cpSync(path.join(packageRoot, 'dist'), path.join(installed, 'dist'), { recursive: true });
	cpSync(path.join(packageRoot, 'templates', 'astro'), path.join(installed, 'templates', 'astro'), { recursive: true });
	cpSync(path.join(packageRoot, 'package.json'), path.join(installed, 'package.json'));

	const result = spawnSync(process.execPath, [path.join(installed, 'dist', 'index.js'), 'app', '--template', 'astro'], { cwd: workspace, encoding: 'utf8' });
	assert.equal(result.status, 0, result.stderr);
	assert.ok(existsSync(path.join(workspace, 'app', 'src', 'pages', 'index.astro')), 'the template files are copied');
	assert.ok(existsSync(path.join(workspace, 'app', '.gitignore')), 'the dotfiles are restored');
	rmSync(workspace, { recursive: true, force: true });
});

test('a missing project name in non-interactive mode fails with the usage hint', () => {
	const result = spawnSync(process.execPath, [cli, '--template', 'react'], { encoding: 'utf8', env: { ...process.env } });
	assert.equal(result.status, 1);
	assert.ok(result.stderr.includes('--template react'));
});
