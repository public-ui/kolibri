import fs from 'fs';
import path from 'path';
import semver from 'semver';

import { FileExtension } from '../../../../types';
import { filterFilesByExt, MODIFIED_FILES, POST_MESSAGES } from '../../../shares/reuse';
import { AbstractTask, TaskOptions } from '../../abstract-task';

const DEPENDENCY_SECTIONS = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'] as const;
const IMPORT_FILE_EXTENSIONS: FileExtension[] = ['cjs', 'cts', 'js', 'jsx', 'mjs', 'mts', 'ts', 'tsx', 'vue'];

const REACT_PACKAGE = '@public-ui/react';
const REACT_LEGACY_PACKAGE = '@public-ui/react-legacy';
const REACT_V19_PACKAGE = '@public-ui/react-v19';
const UTF8_BOM = /^\uFEFF/;

/**
 * Matches a module specifier of the package or one of its subpaths, e.g. `'@public-ui/react'` or
 * `"@public-ui/react/dist"`. The lookahead keeps other packages with the same prefix, such as
 * `@public-ui/react-hook-form-adapter`, untouched.
 */
const createSpecifierRegExp = (packageName: string): RegExp => new RegExp(`(['"\`])${packageName.replace('/', '\\/')}(?=['"\`/])`, 'g');

type PackageJsonContent = Record<string, unknown> & Partial<Record<(typeof DEPENDENCY_SECTIONS)[number], Record<string, string>>>;

/**
 * Renames the React adapters for KoliBri 5, in the `package.json` of the project and in the module
 * specifiers of the source files:
 *
 * 1. `@public-ui/react` becomes `@public-ui/react-legacy`, unless the project uses React 19 or newer or
 *    the installed `@public-ui/react` already is the React 19 adapter of KoliBri 5. The React 18 adapter
 *    `@public-ui/react` of KoliBri 4 continues as `@public-ui/react-legacy`.
 * 2. `@public-ui/react-v19` becomes `@public-ui/react`.
 *
 * Step 1 runs first, so the specifiers renamed by step 2 are not renamed again. A project whose React
 * version cannot be determined counts as a React 18 project, because the `@public-ui/react` adapter of
 * KoliBri 4 did not support React 19.
 */
export class RenameReactAdapterPackagesTask extends AbstractTask {
	private constructor(identifier: string, versionRange: string, dependentTasks: AbstractTask[] = [], options: TaskOptions = {}) {
		super(
			identifier,
			`Rename "${REACT_V19_PACKAGE}" to "${REACT_PACKAGE}" and "${REACT_PACKAGE}" (React 18) to "${REACT_LEGACY_PACKAGE}"`,
			IMPORT_FILE_EXTENSIONS,
			versionRange,
			dependentTasks,
			options,
		);
	}

	public static getInstance(versionRange: string, dependentTasks: AbstractTask[] = [], options: TaskOptions = {}): RenameReactAdapterPackagesTask {
		const identifier = `rename-react-adapter-packages-${versionRange}`;
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new RenameReactAdapterPackagesTask(identifier, versionRange, dependentTasks, options));
		}
		return this.instances.get(identifier) as RenameReactAdapterPackagesTask;
	}

	public run(baseDir: string): void {
		const packageJsonPath = path.resolve(process.cwd(), 'package.json');
		const packageJson = this.readPackageJson(packageJsonPath);
		if (packageJson === null) {
			POST_MESSAGES.add({
				message: `"${packageJsonPath}" could not be parsed, so "${REACT_PACKAGE}" and "${REACT_V19_PACKAGE}" were not renamed. Fix the file and rename the packages in the "package.json" and in the imports as described in BREAKING_CHANGES.v5.md.`,
				type: 'error',
			});
			return;
		}
		const renames: [string, string][] = [];

		if (!this.hasInstalledReact19Adapter() && !this.usesReact19OrNewer(packageJson)) {
			renames.push([REACT_PACKAGE, REACT_LEGACY_PACKAGE]);
		}
		renames.push([REACT_V19_PACKAGE, REACT_PACKAGE]);

		if (packageJson && this.renameDependencies(packageJson, renames)) {
			this.writePackageJson(packageJsonPath, packageJson);
		}

		const renamedLegacyImports = this.renameSpecifiers(baseDir, renames);
		if (renamedLegacyImports || this.hasDependency(packageJson, REACT_LEGACY_PACKAGE)) {
			POST_MESSAGES.add({
				message: `"${REACT_LEGACY_PACKAGE}" (React 18) is deprecated and will be removed with KoliBri 6. Upgrade to React 19 and replace it with "${REACT_PACKAGE}".`,
				type: 'warn',
			});
		}
	}

	/**
	 * @returns `undefined` without a `package.json`, `null` for a `package.json` that cannot be parsed.
	 * A parse failure stops the whole task, because renamed imports without renamed dependencies break the project.
	 */
	private readPackageJson(packageJsonPath: string): PackageJsonContent | null | undefined {
		if (!fs.existsSync(packageJsonPath)) {
			return undefined;
		}
		try {
			return JSON.parse(fs.readFileSync(packageJsonPath, 'utf8').replace(UTF8_BOM, '')) as PackageJsonContent;
		} catch {
			return null;
		}
	}

	/**
	 * Keeps the indentation and the line endings of the existing file, so the diff only shows the renamed keys.
	 */
	private writePackageJson(packageJsonPath: string, packageJson: PackageJsonContent): void {
		const content = fs.readFileSync(packageJsonPath, 'utf8');
		const bom = UTF8_BOM.test(content) ? '\uFEFF' : '';
		const indent = /^[ \t]+/m.exec(content)?.[0] ?? '\t';
		const newline = content.includes('\r\n') ? '\r\n' : '\n';
		const trailingNewline = /\r?\n$/.test(content) ? newline : '';
		fs.writeFileSync(packageJsonPath, bom + JSON.stringify(packageJson, null, indent).replace(/\n/g, newline) + trailingNewline);
		MODIFIED_FILES.add(packageJsonPath);
	}

	/**
	 * The task runs on every migration within KoliBri 5. A project whose installed `@public-ui/react`
	 * requires React 19 uses the React 19 adapter already and keeps it, whether its React version can
	 * be determined or not.
	 */
	private hasInstalledReact19Adapter(): boolean {
		try {
			const { peerDependencies } = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'node_modules/@public-ui/react/package.json'), 'utf8')) as {
				peerDependencies?: Record<string, string>;
			};
			const range = peerDependencies?.react;
			return typeof range === 'string' && semver.validRange(range) !== null && (semver.minVersion(range)?.major ?? 0) >= 19;
		} catch {
			return false;
		}
	}

	/**
	 * The React version installed in `node_modules` wins over the declared range, because the range
	 * (e.g. `catalog:` or `latest`) does not always name a version.
	 */
	private usesReact19OrNewer(packageJson?: PackageJsonContent): boolean {
		const major = this.getInstalledReactMajor() ?? this.getDeclaredReactMajor(packageJson);
		return major !== undefined && major >= 19;
	}

	private getInstalledReactMajor(): number | undefined {
		try {
			const { version } = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'node_modules/react/package.json'), 'utf8')) as { version?: string };
			return semver.valid(version) ? semver.major(version as string) : undefined;
		} catch {
			return undefined;
		}
	}

	private getDeclaredReactMajor(packageJson?: PackageJsonContent): number | undefined {
		for (const section of DEPENDENCY_SECTIONS) {
			const range = packageJson?.[section]?.react;
			if (typeof range === 'string' && semver.validRange(range)) {
				const minVersion = semver.minVersion(range);
				if (minVersion) {
					return minVersion.major;
				}
			}
		}
		return undefined;
	}

	private hasDependency(packageJson: PackageJsonContent | undefined, name: string): boolean {
		return DEPENDENCY_SECTIONS.some((section) => typeof packageJson?.[section]?.[name] === 'string');
	}

	/**
	 * Renames the keys in place and keeps their position. A renamed key whose new name already exists
	 * in the same section is dropped, the existing entry wins.
	 */
	private renameDependencies(packageJson: PackageJsonContent, renames: [string, string][]): boolean {
		let changed = false;
		for (const section of DEPENDENCY_SECTIONS) {
			let dependencies = packageJson[section];
			if (typeof dependencies !== 'object' || dependencies === null) {
				continue;
			}
			for (const [from, to] of renames) {
				if (!(from in dependencies)) {
					continue;
				}
				const renamed: Record<string, string> = {};
				for (const [name, version] of Object.entries(dependencies)) {
					if (name === from) {
						if (!(to in dependencies)) {
							renamed[to] = version;
						}
					} else {
						renamed[name] = version;
					}
				}
				dependencies = renamed;
				changed = true;
			}
			packageJson[section] = dependencies;
		}
		return changed;
	}

	/**
	 * @returns whether a specifier of `@public-ui/react` was renamed to `@public-ui/react-legacy`
	 */
	private renameSpecifiers(baseDir: string, renames: [string, string][]): boolean {
		let renamedLegacyImports = false;
		filterFilesByExt(baseDir, IMPORT_FILE_EXTENSIONS).forEach((file) => {
			const content = fs.readFileSync(file, 'utf8');
			let newContent = content;
			for (const [from, to] of renames) {
				const replaced = newContent.replace(createSpecifierRegExp(from), `$1${to}`);
				if (replaced !== newContent && to === REACT_LEGACY_PACKAGE) {
					renamedLegacyImports = true;
				}
				newContent = replaced;
			}
			if (newContent !== content) {
				MODIFIED_FILES.add(file);
				fs.writeFileSync(file, newContent);
			}
		});
		return renamedLegacyImports;
	}
}

export const RenameReactAdapterPackages = RenameReactAdapterPackagesTask.getInstance('^5');
