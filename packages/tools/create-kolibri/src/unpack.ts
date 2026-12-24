import { cpSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getTemplate } from './templates.js';

/**
 * npm does not publish dotfiles from a package, so templates carry them under an underscore
 * prefix and unpack restores their real name.
 */
const renames: Record<string, string> = {
	_gitignore: '.gitignore',
	'_pnpm-workspace.yaml': 'pnpm-workspace.yaml',
};

const slugifyProjectName = (value: string): string =>
	value
		.toLowerCase()
		.replace(/[^a-z0-9._-]+/g, '-')
		.replace(/^-+|-+$/g, '');

/**
 * Excludes build output and dependencies from the copy: the nested template workspace keeps
 * both locally, while the published package never carries them. The rule matches against the
 * path relative to the template root, because an installed package resolves its templates
 * from inside a `node_modules` directory.
 */
const skipBuildOutput = (templateRoot: string, source: string): boolean => !/(^|[\\/])(node_modules|dist)([\\/]|$)/.test(path.relative(templateRoot, source));

/**
 * Copies the template into the target directory, restores dotfiles and pins every KoliBri
 * dependency to the version of this CLI so template and library come from the same release.
 */
export const unpackTemplate = (templateName: string, targetDir: string, version: string, projectName: string): void => {
	const template = getTemplate(templateName);
	if (!template) {
		throw new Error(`Unknown template "${templateName}".`);
	}

	const templateRoot = path.join(templatesRoot(), templateName);
	mkdirSync(path.dirname(targetDir), { recursive: true });
	cpSync(templateRoot, targetDir, { recursive: true, filter: (source) => skipBuildOutput(templateRoot, source) });

	for (const entry of readdirSync(targetDir)) {
		const target = renames[entry];
		if (target) {
			renameSync(path.join(targetDir, entry), path.join(targetDir, target));
		}
	}

	const packageFile = path.join(targetDir, 'package.json');
	const pkg = JSON.parse(readFileSync(packageFile, 'utf8')) as Record<string, unknown>;
	pkg.name = slugifyProjectName(projectName) || templateName;
	pkg.version = '0.0.0';
	for (const section of ['dependencies', 'devDependencies', 'peerDependencies']) {
		const deps = pkg[section] as Record<string, string> | undefined;
		if (deps) {
			for (const [name, spec] of Object.entries(deps)) {
				if (name.startsWith('@public-ui/') && (spec.startsWith('workspace:') || spec.startsWith('catalog:'))) {
					deps[name] = version;
				}
			}
		}
	}
	writeFileSync(packageFile, JSON.stringify(pkg, null, '\t') + '\n');
};

/**
 * Resolves beside the dist output, so it works in the published package as well as in a
 * locally built one.
 */
export const templatesRoot = (): string => fileURLToPath(new URL('../templates/', import.meta.url));
