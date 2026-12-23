import fs from 'fs';
import child_process from 'node:child_process';
import path from 'path';
import ts from 'typescript';

import { FileExtension } from '../../../../types';
import { ICON_FONTS_URL } from '../../../shares/docs';
import { DEPENDENCY_SECTIONS, hasDependency, PackageJsonContent, readProjectPackageJson, writeProjectPackageJson } from '../../../shares/package-json';
import { filterFilesByExt, findIndexHtml, MODIFIED_FILES, POST_MESSAGES, reportPositions, resolveIndexHtmlPath } from '../../../shares/reuse';
import { applyEdits, findLines, forEachScript, getImportedName, getNamedImports, SCRIPT_FILE_EXTENSIONS } from '../../../shares/script';
import { AbstractTask } from '../../abstract-task';
import { ReplaceThemesMetaPackage } from './themes';

type Font = {
	/** Folders of the font in the assets KoliBri 4 and older published. */
	folders: string[];
	imports: string[];
	/** Peer dependency of the theme packages that provides the font. */
	peerDependency?: { name: string; version: string };
	/** Theme packages that use the font. */
	themes: string[];
};

const KOLICONS: Font = { folders: ['kolicons'], imports: ['@public-ui/components/assets/kolicons/style.css'], themes: [] };

export const FONTS: Font[] = [
	KOLICONS,
	{
		folders: ['fontawesome-free'],
		imports: ['@fortawesome/fontawesome-free/css/all.min.css'],
		peerDependency: { name: '@fortawesome/fontawesome-free', version: '6.7.2' },
		themes: ['@public-ui/theme-bwst', '@public-ui/theme-default'],
	},
	{
		folders: ['codicons'],
		imports: ['@vscode/codicons/dist/codicon.css'],
		peerDependency: { name: '@vscode/codicons', version: '0.0.46-24' },
		themes: ['@public-ui/theme-default', '@public-ui/theme-desy'],
	},
	{
		folders: ['noto-sans'],
		imports: ['@fontsource/noto-sans/400.css', '@fontsource/noto-sans/700.css'],
		peerDependency: { name: '@fontsource/noto-sans', version: '5.3.0' },
		themes: ['@public-ui/theme-bwst'],
	},
	{
		folders: ['fira-sans-v17-latin'],
		imports: ['400', '500', '600', '700'].map((weight) => `@fontsource/fira-sans/${weight}.css`),
		peerDependency: { name: '@fontsource/fira-sans', version: '5.3.0' },
		themes: ['@public-ui/theme-kern'],
	},
	{ folders: ['desy-icons'], imports: ['@public-ui/theme-desy/assets/desy-icons/style.css'], themes: ['@public-ui/theme-desy'] },
	{ folders: ['ecl-icons'], imports: ['@public-ui/theme-ecl/assets/ecl-icons/style.css'], themes: ['@public-ui/theme-ecl'] },
	{
		folders: ['material-symbols-subset'],
		imports: ['@public-ui/theme-kern/assets/material-symbols-subset/style.css'],
		themes: ['@public-ui/theme-kern'],
	},
];

/** Fonts of the former `@public-ui/themes` assets without a successor in KoliBri 5. */
const UNSHIPPED_FOLDERS = ['bundes', 'icofont', 'kreon', 'material-icons', 'material-symbols', 'roboto', 'tabler-icons'];

const REMOVED_ASSETS = new RegExp(
	`node_modules/@public-ui/(themes/assets|theme-[a-z]+/assets/(${FONTS.filter(({ peerDependency }) => peerDependency)
		.flatMap(({ folders }) => folders)
		.join('|')})/)`,
);

const createLinkRegExp = (folders: string[]): RegExp =>
	new RegExp(`[ \\t]*<link\\b[^>]*href=["'][^"']*assets/(${folders.join('|')})/[^"']*["'][^>]*>[ \\t]*\\r?\\n?`, 'g');

/**
 * Loads the icon fonts with CSS imports next to the registration of KoliBri. The packages of KoliBri 5 contain neither
 * the third-party fonts nor the assets of `@public-ui/themes`, so the links and copy scripts of these fonts are removed.
 * A link stays if a script of the project still copies its folder or the project keeps the folder itself.
 */
class ImportIconFontsTask extends AbstractTask {
	private hasNewImports = false;
	private pendingImports: string[] = [];
	private removedLinks: string[] = [];

	private constructor(identifier: string) {
		super(identifier, 'Import the CSS of the icon fonts', SCRIPT_FILE_EXTENSIONS, '^4', [ReplaceThemesMetaPackage], { appliesSinceMajor: 5 });
	}

	public static getInstance(): ImportIconFontsTask {
		const identifier = 'import-icon-fonts';
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new ImportIconFontsTask(identifier));
		}
		return this.instances.get(identifier) as ImportIconFontsTask;
	}

	public run(baseDir: string): void {
		this.removedLinks = [];
		const packageJson = readProjectPackageJson();
		if (!packageJson) {
			return;
		}
		const indexHtml = this.getIndexHtml(baseDir);
		const html = indexHtml ? fs.readFileSync(indexHtml, 'utf8') : '';
		const themes = Array.from(new Set(FONTS.flatMap((font) => font.themes))).filter((theme) => hasDependency(packageJson, theme));
		// The application may use the glyphs of the linked icon fonts itself. A text font only replaces the one of its theme.
		const isLinkedIconFont = (font: Font) =>
			['codicons', 'fontawesome-free'].some((folder) => font.folders.includes(folder)) && createLinkRegExp(font.folders).test(html);
		const fonts = FONTS.filter((font) => font === KOLICONS || font.themes.some((theme) => themes.includes(theme)) || isLinkedIconFont(font));

		const imports = fonts.flatMap((font) => font.imports).filter((name) => !this.isLoaded(baseDir, name));
		if (imports.length > 0 && !this.addImports(baseDir, packageJson, imports)) {
			this.pendingImports = imports;
			return;
		}

		this.hasNewImports = imports.length > 0;

		const hasNewDependencies = this.addDependencies(packageJson, fonts);
		const hasRemovedScripts = this.removeCopyScripts(packageJson);
		if (hasRemovedScripts || hasNewDependencies) {
			writeProjectPackageJson(packageJson);
		}

		if (indexHtml) {
			const scripts = Object.values(packageJson.scripts ?? {}).join('\n');
			const unshipped = [...UNSHIPPED_FOLDERS, ...FONTS.flatMap(({ folders }) => folders)].filter(
				(folder) => !scripts.includes(folder) && !this.isOwnFolder(path.join(path.dirname(indexHtml), 'assets', folder)),
			);
			const folders = Array.from(new Set([...fonts.flatMap(({ folders }) => folders), ...unshipped]));
			const links = html.match(createLinkRegExp(folders)) ?? [];
			if (links.length > 0) {
				fs.writeFileSync(indexHtml, html.replace(createLinkRegExp(folders), ''));
				MODIFIED_FILES.add(indexHtml);
				this.removedLinks = links.map((link) => /assets\/([^/"']+)\//.exec(link)?.[1] ?? link.trim());
			}
		}
	}

	public report(baseDir: string): void {
		if (this.pendingImports.length > 0) {
			POST_MESSAGES.add({
				message: `The icon fonts are loaded with CSS imports. Add them to the global styles or the entry point of your application, then remove their links and copy scripts:\n${this.pendingImports.map((name) => `    ${name}`).join('\n')}`,
				type: 'warn',
			});
		}
		if (this.hasNewImports && fs.readdirSync(process.cwd()).some((name) => /^webpack\.config\.\w+$/.test(name))) {
			POST_MESSAGES.add({
				message:
					'The icon fonts are bundled now. Webpack 5 writes broken font files if a rule for fonts uses the "file-loader" or the "url-loader". Replace the loader by "type: \'asset/resource\'". If the "sass-loader" processes CSS files, too, set its "sassOptions.charset" to "false"; otherwise browsers ignore the fonts of the production build.',
				type: 'warn',
			});
		}
		const indexHtml = this.getIndexHtml(baseDir);
		if (indexHtml && this.removedLinks.length > 0) {
			POST_MESSAGES.add({
				docs: ICON_FONTS_URL,
				message: `KoliBri does not publish these fonts as assets anymore. Their links were removed from "${path.relative(process.cwd(), indexHtml).split(path.sep).join('/')}": ${this.removedLinks.join(', ')}. Delete the assets copied before the migration and copy them again, e.g. "rm -rf public/assets && npm run prepare". If the application uses one of these fonts itself, load it from its own package.`,
				type: 'warn',
			});
		}
		if (indexHtml) {
			const folders = [...UNSHIPPED_FOLDERS, ...FONTS.flatMap((font) => font.folders)];
			reportPositions(
				'KoliBri does not publish these fonts as assets anymore. Remove the links or load the fonts from their own packages:',
				findLines(indexHtml, new RegExp(`<link\\b.*assets/(${folders.join('|')})/`)),
				ICON_FONTS_URL,
			);
		}
	}

	/** Whether the folder exists and Git does not ignore it, i.e. it is no copy of former assets. */
	private isOwnFolder(folder: string): boolean {
		if (!fs.existsSync(folder)) {
			return false;
		}
		try {
			child_process.execFileSync('git', ['check-ignore', '--quiet', '--no-index', folder], { cwd: path.dirname(folder), stdio: 'ignore' });
			return false;
		} catch {
			// Exit code 1 means not ignored; without Git the folder counts as part of the project, too.
			return true;
		}
	}

	private getIndexHtml(baseDir: string): string | undefined {
		const location = findIndexHtml(baseDir);
		return location === undefined ? undefined : resolveIndexHtmlPath([location]);
	}

	private isLoaded(baseDir: string, name: string): boolean {
		const extensions: FileExtension[] = [...SCRIPT_FILE_EXTENSIONS, 'css', 'sass', 'scss', 'vue'];
		return filterFilesByExt(baseDir, extensions).some((file) => fs.readFileSync(file, 'utf8').includes(name));
	}

	/**
	 * Adds the imports to the files that register KoliBri.
	 * @returns `false` if no file takes them. The Angular CLI bundles global styles from its configuration only.
	 */
	private addImports(baseDir: string, packageJson: PackageJsonContent, imports: string[]): boolean {
		if (hasDependency(packageJson, '@angular/core')) {
			return false;
		}
		let added = false;
		forEachScript(baseDir, '@public-ui/components', (source, file) => {
			const registers = getNamedImports(source, (specifier) => specifier === '@public-ui/components').some((specifier) =>
				['bootstrap', 'register'].includes(getImportedName(specifier)),
			);
			const firstImport = source.statements.find(ts.isImportDeclaration);
			if (registers && firstImport && !/\.(spec|test)\.\w+$/.test(path.basename(file))) {
				const position = firstImport.getStart();
				applyEdits(file, [{ start: position, end: position, text: `${imports.map((name) => `import '${name}';`).join('\n')}\n\n` }]);
				added = true;
			}
		});
		return added;
	}

	private addDependencies(packageJson: PackageJsonContent, fonts: Font[]): boolean {
		const missing = fonts.flatMap(({ peerDependency }) => (peerDependency && !hasDependency(packageJson, peerDependency.name) ? [peerDependency] : []));
		if (missing.length > 0) {
			const section = DEPENDENCY_SECTIONS.find((key) => '@public-ui/components' in (packageJson[key] ?? {})) ?? 'dependencies';
			packageJson[section] = { ...packageJson[section], ...Object.fromEntries(missing.map(({ name, version }) => [name, version])) };
		}
		return missing.length > 0;
	}

	/** Removes the commands that copy assets the packages do not contain anymore, because `cpy` fails without a match. */
	private removeCopyScripts(packageJson: PackageJsonContent): boolean {
		const { scripts } = packageJson;
		let changed = false;
		Object.entries(scripts ?? {}).forEach(([name, script]) => {
			const commands = script.split(/\s*&&\s*/);
			const remaining = commands.filter((command) => !(/^(npx )?cpy\b/.test(command) && REMOVED_ASSETS.test(command)));
			if (!scripts || remaining.length === commands.length) {
				return;
			}
			changed = true;
			if (remaining.length > 0) {
				scripts[name] = remaining.join(' && ');
			} else if (this.isScriptRequired(scripts, name)) {
				scripts[name] = 'exit 0';
			} else {
				delete scripts[name];
			}
		});
		return changed;
	}

	/** Whether another script runs the script by its name or as the last match of a pattern such as `prepare:*`. */
	private isScriptRequired(scripts: Record<string, string>, name: string): boolean {
		const others = Object.entries(scripts).filter(([other]) => other !== name);
		const prefix = name.slice(0, name.lastIndexOf(':') + 1);
		return others.some(
			([, script]) =>
				script.split(/[\s"']+/).includes(name) || (prefix !== '' && script.includes(`${prefix}*`) && !others.some(([other]) => other.startsWith(prefix))),
		);
	}
}

export const ImportIconFonts = ImportIconFontsTask.getInstance();
