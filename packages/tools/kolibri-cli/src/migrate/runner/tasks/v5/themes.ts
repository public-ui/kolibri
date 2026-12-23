import fs from 'fs';
import path from 'path';
import ts from 'typescript';

import { FileExtension } from '../../../../types';
import { getBreakingChangesUrl } from '../../../shares/docs';
import { DEPENDENCY_SECTIONS, hasDependency, readProjectPackageJson, writeProjectPackageJson } from '../../../shares/package-json';
import { filterFilesByExt, POST_MESSAGES, reportPositions } from '../../../shares/reuse';
import { applyEdits, Edit, findLines, forEachScript, getImportedName, SCRIPT_FILE_EXTENSIONS } from '../../../shares/script';
import { AbstractTask } from '../../abstract-task';

const THEMES_PACKAGE = '@public-ui/themes';

const PACKAGE_BY_THEME: Record<string, string> = {
	BWSt: '@public-ui/theme-bwst',
	DEFAULT: '@public-ui/theme-default',
	DesyV11: '@public-ui/theme-desy',
	ECL_EC: '@public-ui/theme-ecl',
	ECL_EU: '@public-ui/theme-ecl',
	KERN_V2: '@public-ui/theme-kern',
};

/**
 * Replaces the meta package `@public-ui/themes` by the theme packages the application imports. Themes without a
 * successor keep their import, so the compiler points to the usages as well.
 */
class ReplaceThemesMetaPackageTask extends AbstractTask {
	private constructor(identifier: string) {
		super(identifier, `Replace "${THEMES_PACKAGE}" by the individual theme packages`, SCRIPT_FILE_EXTENSIONS, '^4', [], { appliesSinceMajor: 5 });
	}

	public static getInstance(): ReplaceThemesMetaPackageTask {
		const identifier = 'replace-themes-meta-package';
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new ReplaceThemesMetaPackageTask(identifier));
		}
		return this.instances.get(identifier) as ReplaceThemesMetaPackageTask;
	}

	public run(baseDir: string): void {
		const packages = new Set<string>();
		forEachScript(baseDir, THEMES_PACKAGE, (source, file) => {
			const edits: Edit[] = [];
			source.statements.forEach((statement) => {
				if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier) || statement.moduleSpecifier.text !== THEMES_PACKAGE) {
					return;
				}
				const bindings = statement.importClause?.namedBindings;
				if (statement.importClause?.name || !bindings || !ts.isNamedImports(bindings)) {
					return;
				}
				const specifiersByPackage = new Map<string, string[]>();
				bindings.elements.forEach((specifier) => {
					const name = PACKAGE_BY_THEME[getImportedName(specifier)] ?? THEMES_PACKAGE;
					specifiersByPackage.set(name, [...(specifiersByPackage.get(name) ?? []), specifier.getText()]);
				});
				const quote = statement.moduleSpecifier.getText()[0];
				const keyword = statement.importClause.isTypeOnly ? 'import type' : 'import';
				const text = Array.from(specifiersByPackage)
					.map(([name, specifiers]) => `${keyword} { ${specifiers.join(', ')} } from ${quote}${name}${quote};`)
					.join('\n');
				specifiersByPackage.forEach((_, name) => packages.add(name));
				edits.push({ start: statement.getStart(), end: statement.getEnd(), text });
			});
			applyEdits(file, edits);
		});
		packages.delete(THEMES_PACKAGE);
		if (packages.size > 0) {
			this.replaceDependency(Array.from(packages).sort());
		}
	}

	public report(baseDir: string): void {
		const extensions: FileExtension[] = [...SCRIPT_FILE_EXTENSIONS, 'css', 'html', 'sass', 'scss', 'vue'];
		const positions = filterFilesByExt(path.resolve(process.cwd(), baseDir), extensions)
			.filter((file) => fs.readFileSync(file, 'utf8').includes(THEMES_PACKAGE))
			.flatMap((file) => findLines(file, new RegExp(`${THEMES_PACKAGE}(?![\\w-])`)));
		reportPositions(
			`"${THEMES_PACKAGE}" is empty since version 5. Themes such as "BMF" and "ITZBund" are not part of KoliBri anymore; import other themes from their "@public-ui/theme-*" package:`,
			positions,
			getBreakingChangesUrl(5),
		);
		if (positions.length === 0 && hasDependency(readProjectPackageJson(), THEMES_PACKAGE)) {
			POST_MESSAGES.add({
				message: `"${THEMES_PACKAGE}" in your package.json is empty since version 5 and no import of it was found. Replace it by the "@public-ui/theme-*" packages you use.`,
				type: 'warn',
			});
		}
	}

	/** Keeps the position of the meta package and its version, which the migration raises for all packages at the end. */
	private replaceDependency(packages: string[]): void {
		const packageJson = readProjectPackageJson();
		if (!packageJson || !hasDependency(packageJson, THEMES_PACKAGE)) {
			return;
		}
		DEPENDENCY_SECTIONS.forEach((section) => {
			const dependencies = packageJson[section];
			if (dependencies && THEMES_PACKAGE in dependencies) {
				packageJson[section] = Object.fromEntries(
					Object.entries(dependencies).flatMap(([name, version]) =>
						name === THEMES_PACKAGE ? packages.filter((theme) => !(theme in dependencies)).map((theme) => [theme, version]) : [[name, version]],
					),
				) as Record<string, string>;
			}
		});
		writeProjectPackageJson(packageJson);
	}
}

export const ReplaceThemesMetaPackage = ReplaceThemesMetaPackageTask.getInstance();
