#!/usr/bin/env node
/**
 * Replaces the installed @public-ui packages of the seed templates with the packages of this
 * repository, so the CI builds and tests the templates against the current monorepo state
 * instead of the release the templates declare for their users.
 *
 * Run after the template dependencies are installed and after the local packages are built.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(packageRoot, '../../..');
const templatesRoot = path.join(packageRoot, 'templates');

const PACKAGES = {
	'@public-ui/components': 'packages/components',
	'@public-ui/eslint-config': 'packages/tools/eslint-config',
	'@public-ui/hydrate': 'packages/adapters/hydrate',
	'@public-ui/preact': 'packages/adapters/preact',
	'@public-ui/react': 'packages/adapters/react',
	'@public-ui/react-hook-form-adapter': 'packages/adapters/react-hook-form-adapter',
	'@public-ui/react-legacy': 'packages/adapters/react-legacy',
	'@public-ui/sample-react': 'packages/samples/react',
	'@public-ui/solid': 'packages/adapters/solid',
	'@public-ui/stylelint-rules': 'packages/tools/stylelint-rules',
	'@public-ui/svelte': 'packages/adapters/svelte',
	'@public-ui/theme-default': 'packages/themes/default',
	'@public-ui/visual-tests': 'packages/tools/visual-tests',
	'@public-ui/vue': 'packages/adapters/vue',
};

const templates = fs.readdirSync(templatesRoot).filter((entry) => fs.existsSync(path.join(templatesRoot, entry, 'package.json')));

let linked = 0;
for (const template of templates) {
	const pkg = JSON.parse(fs.readFileSync(path.join(templatesRoot, template, 'package.json'), 'utf8'));
	const declared = ['dependencies', 'devDependencies', 'peerDependencies']
		.flatMap((section) => Object.keys(pkg[section] ?? {}))
		.filter((name) => name.startsWith('@public-ui/') && PACKAGES[name]);

	for (const name of declared) {
		const target = path.join(repoRoot, PACKAGES[name]);
		if (!fs.existsSync(target)) {
			continue;
		}
		const installed = path.join(templatesRoot, template, 'node_modules', name);
		fs.rmSync(installed, { force: true, recursive: true });
		fs.mkdirSync(path.dirname(installed), { recursive: true });
		fs.symlinkSync(target, installed, 'junction');
		linked++;
	}
	console.log(`  ${template}: ${declared.length} packages linked`);
}

console.log(`Linked ${linked} local packages into ${templates.length} templates.`);
