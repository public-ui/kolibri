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

/**
 * The React-family adapters import React. A link would resolve it to the copy of the monorepo,
 * which breaks the hooks of the app, so their build output is copied into the installed package
 * instead. The installed package keeps its dependency context, and the React of the template
 * stays the only one. That context also holds the released components, which lack the tags the
 * adapter gained since, so they are replaced by a link: the components do not import React.
 */
const COPY_PACKAGES = new Set(['@public-ui/react', '@public-ui/react-legacy', '@public-ui/react-hook-form-adapter']);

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

/** Replaces an installed package by a link to the package of this repository. */
const linkPackage = (installed, target) => {
	fs.rmSync(installed, { force: true, recursive: true });
	fs.mkdirSync(path.dirname(installed), { recursive: true });
	fs.symlinkSync(target, installed, 'junction');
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
		const installedSource = path.join(templatesRoot, template, 'node_modules', name);
		if (!fs.existsSync(target) || !fs.existsSync(installedSource)) {
			continue;
		}
		if (COPY_PACKAGES.has(name)) {
			const installed = fs.realpathSync(installedSource);
			fs.rmSync(path.join(installed, 'dist'), { force: true, recursive: true });
			fs.cpSync(path.join(target, 'dist'), path.join(installed, 'dist'), { recursive: true });
			linkPackage(path.join(installed, '../components'), path.join(repoRoot, PACKAGES['@public-ui/components']));
		} else {
			linkPackage(installedSource, target);
		}
		linked++;
	}
	console.log(`  ${template}: ${declared.length} packages replaced`);
}

console.log(`Replaced ${linked} packages in ${templates.length} templates.`);
