import fs from 'fs';
import child_process from 'node:child_process';
import path from 'path';
import semver from 'semver';

import { ICON_FONTS_URL } from './shares/docs';
import { DEPENDENCY_SECTIONS, getReactMajor, hasDependency, PackageJsonContent, readProjectPackageJson } from './shares/package-json';
import { getPackageManagerCommand } from './shares/reuse';

/** Minutes pnpm holds back new releases by default since version 11. `pnpm config get` does not return this default. */
const DEFAULT_MINIMUM_RELEASE_AGE = 1440;

/** Oldest version of Angular with an adapter for KoliBri 5. */
const MIN_ANGULAR_MAJOR = 20;

/** Dependencies that bundle fonts with the "file-loader" or the "url-loader". */
const FONT_LOADERS = ['@leanup/stack-webpack', 'file-loader', 'url-loader'];

function getReactHint(packageJson: PackageJsonContent): string | undefined {
	if (!hasDependency(packageJson, 'react')) {
		return undefined;
	}
	const major = getReactMajor(packageJson);
	if (major === undefined) {
		return 'The React version was not found, so the migration expects React 18 and uses "@public-ui/react-legacy". For React 19, install the dependencies first.';
	}
	if (major < 18) {
		return `React ${major} is not supported. Upgrade to React 19 ("@public-ui/react") or React 18 ("@public-ui/react-legacy") first.`;
	}
	return major === 18
		? 'React 18 needs "@public-ui/react-legacy", which will be removed with KoliBri 6. Upgrade to React 19 to use "@public-ui/react".'
		: `React ${major} needs "@public-ui/react".`;
}

/** Hint on an adapter that is not published for version 5. */
function getAngularHint(packageJson: PackageJsonContent): string | undefined {
	const major = DEPENDENCY_SECTIONS.flatMap((section) => Object.keys(packageJson[section] ?? {}))
		.map((name) => Number(/^@public-ui\/angular-v(\d+)$/.exec(name)?.[1]))
		.find((version) => version < MIN_ANGULAR_MAJOR);
	return major === undefined
		? undefined
		: `"@public-ui/angular-v${major}" has no version 5, so the installation will fail. Upgrade to Angular ${MIN_ANGULAR_MAJOR} or later and replace the package, e.g. by "@public-ui/angular-v${MIN_ANGULAR_MAJOR}".`;
}

function getReleaseAgeHint(): string | undefined {
	const pnpm = (...args: string[]) => child_process.execSync(['pnpm', ...args].join(' '), { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
	try {
		if (!getPackageManagerCommand('install').startsWith('pnpm')) {
			return undefined;
		}
		const configured = Number(pnpm('config', 'get', 'minimumReleaseAge'));
		const age = Number.isNaN(configured) ? (semver.major(pnpm('--version')) >= 11 ? DEFAULT_MINIMUM_RELEASE_AGE : 0) : configured;
		if (age === 0 || pnpm('config', 'get', 'minimumReleaseAgeExclude').includes('@public-ui/')) {
			return undefined;
		}
		return `pnpm does not install packages published within the last ${age} minutes ("minimumReleaseAge"). For a new release of KoliBri, add "@public-ui/*" to "minimumReleaseAgeExclude" in the pnpm-workspace.yaml.`;
	} catch {
		return undefined;
	}
}

function getWebpackHint(packageJson: PackageJsonContent): string | undefined {
	const usesLoader =
		FONT_LOADERS.some((name) => hasDependency(packageJson, name)) ||
		fs
			.readdirSync(process.cwd())
			.filter((name) => /^webpack\.config\.\w+$/.test(name))
			.some((name) => /\b(file|url)-loader\b/.test(fs.readFileSync(path.resolve(process.cwd(), name), 'utf8')));
	return usesLoader
		? `Webpack 5 writes broken font files with the "file-loader" or the "url-loader", so the icons will be missing. Replace the loader by "type: 'asset/resource'": ${ICON_FONTS_URL}`
		: undefined;
}

/** Hints on the project that affect the migration to version 5 or the installation. */
export function getPreflightHints(targetVersion: string): string[] {
	const packageJson = readProjectPackageJson();
	const hints = [getReleaseAgeHint()];
	if (packageJson && semver.major(targetVersion) >= 5) {
		hints.push(getAngularHint(packageJson), getReactHint(packageJson), getWebpackHint(packageJson));
	}
	return hints.filter((hint) => hint !== undefined);
}
