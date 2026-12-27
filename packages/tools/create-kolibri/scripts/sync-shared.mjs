#!/usr/bin/env node
/**
 * Copies the shared showcase source into every template so generated projects are
 * self-contained. The html template additionally gets a transpiled JavaScript copy, because
 * it runs without a bundler that could compile TypeScript.
 *
 * `--check` verifies the sync instead of writing and exits non-zero on drift.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sharedRoot = path.join(packageRoot, 'shared');

const SOURCE_FILES = ['form-values.ts', 'model.ts', 'showcase.css', 'showcase.ts'];
const VALUE_FILES = ['form-values.ts', 'model.ts', 'showcase.css'];

/** Framework-free templates render showcase.ts themselves, so they get the full source. */
const TYPE_SCRIPT_TEMPLATES = ['astro'];
/** The html template cannot compile TypeScript, so it receives a transpiled copy. */
const JAVASCRIPT_TEMPLATE = 'html';
/** The theme template ships its own content and takes no part in the shared showcase. */
const NO_SHOWCASE_TEMPLATES = new Set(['theme']);
/** Templates that keep their sources outside a `src` directory. */
const SHARED_DIRS = { html: 'app', nextjs: 'app/shared', nuxt: 'app/shared', 'react-router': 'app/shared' };

/** The express template needs the TypeScript model for the server and the transpiled values for the client. */
const MULTI_TARGET_TEMPLATES = {
	express: [
		{ dir: 'src/shared', files: ['model.ts'] },
		{ dir: 'app', files: ['form-values.js', 'model.js', 'showcase.css'] },
	],
};

const syncTargets = (templateName) => {
	if (MULTI_TARGET_TEMPLATES[templateName]) {
		return MULTI_TARGET_TEMPLATES[templateName];
	}
	if (templateName === JAVASCRIPT_TEMPLATE) {
		return [{ dir: SHARED_DIRS[templateName], files: ['form-values.js', 'model.js', 'showcase.css', 'showcase.js'] }];
	}
	return [
		{
			dir: SHARED_DIRS[templateName] ?? 'src/shared',
			files: TYPE_SCRIPT_TEMPLATES.includes(templateName) ? SOURCE_FILES : VALUE_FILES,
		},
	];
};

const listTemplates = () => {
	const dir = path.join(packageRoot, 'templates');
	return existsSync(dir)
		? readdirSync(dir, { withFileTypes: true })
				.filter((entry) => entry.isDirectory() && !entry.name.startsWith('.') && !NO_SHOWCASE_TEMPLATES.has(entry.name))
				.map((entry) => entry.name)
		: [];
};

const transpile = (sourceFile) => {
	const source = readFileSync(sourceFile, 'utf8');
	const result = ts.transpileModule(source, {
		compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
		fileName: sourceFile,
	});
	return result.outputText;
};

const check = process.argv.includes('--check');
const drift = [];

for (const templateName of listTemplates()) {
	for (const target of syncTargets(templateName)) {
		const targetRoot = path.join(packageRoot, 'templates', templateName, target.dir);

		const buildEntries = target.files.map((file) => {
			const sourceName = file.replace(/\.js$/, '.ts');
			const sourcePath = path.join(sharedRoot, sourceName);
			if (!existsSync(sourcePath)) {
				throw new Error(`Missing shared source file: ${sourceName}`);
			}
			const content = file.endsWith('.js') ? transpile(sourcePath) : readFileSync(sourcePath, 'utf8');
			return { file, content, targetPath: path.join(targetRoot, file) };
		});

		for (const { file, content, targetPath } of buildEntries) {
			if (check) {
				if (!existsSync(targetPath) || readFileSync(targetPath, 'utf8') !== content) {
					drift.push(`templates/${templateName}/${target.dir}/${file}`);
				}
			} else {
				mkdirSync(targetRoot, { recursive: true });
				writeFileSync(targetPath, content);
			}
		}
	}
}

if (check) {
	if (drift.length > 0) {
		console.error(`The shared showcase is out of sync. Run "pnpm sync-shared" and commit the result:\n  ${drift.join('\n  ')}`);
		process.exit(1);
	}
	console.log('Shared showcase is in sync.');
} else {
	console.log('Shared showcase synced into all templates.');
}
