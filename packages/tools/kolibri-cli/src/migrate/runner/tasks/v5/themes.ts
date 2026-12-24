import fs from 'fs';
import path from 'path';
import ts from 'typescript';

import { FileExtension } from '../../../../types';
import { getBreakingChangesUrl } from '../../../shares/docs';
import { DEPENDENCY_SECTIONS, hasDependency, readProjectPackageJson, writeProjectPackageJson } from '../../../shares/package-json';
import { filterFilesByExt, POST_MESSAGES, reportPositions } from '../../../shares/reuse';
import {
	applyEdits,
	Edit,
	findLines,
	forEachScript,
	getImportedName,
	getPosition,
	parseScript,
	SCRIPT_FILE_EXTENSIONS,
	statementRange,
	visit,
} from '../../../shares/script';
import { AbstractTask } from '../../abstract-task';

const THEMES_PACKAGE = '@public-ui/themes';
const NO_SUCCESSOR_COMMENT = '// No successor in KoliBri 5:';

const PACKAGE_BY_THEME: Record<string, string> = {
	BWSt: '@public-ui/theme-bwst',
	DEFAULT: '@public-ui/theme-default',
	DesyV11: '@public-ui/theme-desy',
	ECL_EC: '@public-ui/theme-ecl',
	ECL_EU: '@public-ui/theme-ecl',
	KERN_V2: '@public-ui/theme-kern',
};

/**
 * Replaces the meta package `@public-ui/themes` by the theme packages the application imports. A theme without a
 * successor is commented out in its import and in the lists it is part of, if these lists are its only usages, so the
 * application keeps its content and still builds. Otherwise it keeps its import, so the compiler points to the usages.
 */
class ReplaceThemesMetaPackageTask extends AbstractTask {
	private commentedThemes = new Set<string>();
	/** Files with the elements of the lists that remain, to find the lists after all tasks changed the files. */
	private changedLists: { elements: string; file: string }[] = [];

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
		this.commentedThemes.clear();
		this.changedLists = [];
		const packages = new Set<string>();
		forEachScript(baseDir, THEMES_PACKAGE, (source, file) => {
			const edits: Edit[] = [];
			const commentedOfFile: ts.ImportSpecifier[] = [];
			source.statements.forEach((statement) => {
				if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier) || statement.moduleSpecifier.text !== THEMES_PACKAGE) {
					return;
				}
				const bindings = statement.importClause?.namedBindings;
				if (statement.importClause?.name || !bindings || !ts.isNamedImports(bindings)) {
					return;
				}
				const commented = bindings.elements.filter(
					(specifier) =>
						!PACKAGE_BY_THEME[getImportedName(specifier)] &&
						this.findReferences(source, specifier).every((reference) => ts.isArrayLiteralExpression(reference.parent)),
				);
				commentedOfFile.push(...commented);
				commented.forEach((specifier) => this.commentedThemes.add(getImportedName(specifier)));
				const specifiersByPackage = new Map<string, string[]>();
				bindings.elements.forEach((specifier) => {
					if (commented.includes(specifier)) {
						return;
					}
					const name = PACKAGE_BY_THEME[getImportedName(specifier)] ?? THEMES_PACKAGE;
					specifiersByPackage.set(name, [...(specifiersByPackage.get(name) ?? []), specifier.getText()]);
				});
				const quote = statement.moduleSpecifier.getText()[0];
				const keyword = statement.importClause.isTypeOnly ? 'import type' : 'import';
				const text = [
					...Array.from(specifiersByPackage).map(([name, specifiers]) => `${keyword} { ${specifiers.join(', ')} } from ${quote}${name}${quote};`),
					...(commented.length > 0
						? [`${NO_SUCCESSOR_COMMENT} ${keyword} { ${commented.map((specifier) => specifier.getText()).join(', ')} } from ${quote}${THEMES_PACKAGE}${quote};`]
						: []),
				].join('\n');
				specifiersByPackage.forEach((_, name) => packages.add(name));
				edits.push(text === '' ? { ...statementRange(statement), text } : { start: statement.getStart(), end: statement.getEnd(), text });
			});
			// One edit per list, as a list can contain themes of several imports.
			const lists = this.findLists(source, commentedOfFile);
			edits.push(...lists.map((list) => this.commentOutOfList(list, commentedOfFile)));
			applyEdits(file, edits);
			this.changedLists.push(...lists.map((list) => ({ elements: this.getRemainingElements(list, commentedOfFile), file })));
		});
		packages.delete(THEMES_PACKAGE);
		if (packages.size > 0) {
			this.replaceDependency(Array.from(packages).sort());
		}
	}

	public report(baseDir: string): void {
		if (this.commentedThemes.size > 0) {
			const lists = this.findChangedLists();
			POST_MESSAGES.add({
				docs: getBreakingChangesUrl(5),
				message: [
					`These themes have no successor in version 5 and were commented out in the imports${lists.length > 0 ? ' and lists' : ''}: ${Array.from(this.commentedThemes).join(', ')}. Decide how the application replaces them, e.g. in a theme selection, and delete the comments.${lists.length > 0 ? ' Changed lists:' : ''}`,
					...lists.map((position) => `    ${position}`),
				].join('\n'),
				type: 'warn',
			});
		}
		const extensions: FileExtension[] = [...SCRIPT_FILE_EXTENSIONS, 'css', 'html', 'sass', 'scss', 'vue'];
		const positions = filterFilesByExt(path.resolve(process.cwd(), baseDir), extensions)
			.filter((file) => fs.readFileSync(file, 'utf8').includes(THEMES_PACKAGE))
			.flatMap((file) => findLines(file, new RegExp(`^(?![ \\t]*${NO_SUCCESSOR_COMMENT}).*?${THEMES_PACKAGE}(?![\\w-])`, 'm')));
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

	/** Identifiers that refer to the imported name in the file, without the import itself. */
	private findReferences(source: ts.SourceFile, specifier: ts.ImportSpecifier): ts.Identifier[] {
		const references: ts.Identifier[] = [];
		visit(source, (node) => {
			if (ts.isIdentifier(node) && node !== specifier.name && node !== specifier.propertyName && node.text === specifier.name.text) {
				references.push(node);
			}
		});
		return references;
	}

	/** Lists that contain the themes, which are the only usages of the themes. */
	private findLists(source: ts.SourceFile, specifiers: readonly ts.ImportSpecifier[]): ts.ArrayLiteralExpression[] {
		const lists = new Set<ts.ArrayLiteralExpression>();
		specifiers.forEach((specifier) => this.findReferences(source, specifier).forEach((reference) => lists.add(reference.parent as ts.ArrayLiteralExpression)));
		return Array.from(lists);
	}

	/** Turns the themes into comments, e.g. `[BMF, DEFAULT]` into `[/* BMF, *\/ DEFAULT]`. The comma stays in the comment, so no hole remains in the list. */
	private commentOutOfList(list: ts.ArrayLiteralExpression, specifiers: readonly ts.ImportSpecifier[]): Edit {
		const lastKept = list.elements.reduce((last, element, index) => (this.isTheme(element, specifiers) ? last : index), -1);
		const text = list.elements
			.map((element, index) => (this.isTheme(element, specifiers) ? `/* ${element.getText()}, */` : `${element.getText()}${index < lastKept ? ',' : ''}`))
			.join(' ');
		return { start: list.getStart(), end: list.getEnd(), text: `[${text}]` };
	}

	private getRemainingElements(list: ts.ArrayLiteralExpression, specifiers: readonly ts.ImportSpecifier[]): string {
		return list.elements
			.filter((element) => !this.isTheme(element, specifiers))
			.map((element) => element.getText())
			.join(', ');
	}

	private isTheme(element: ts.Expression, specifiers: readonly ts.ImportSpecifier[]): boolean {
		return ts.isIdentifier(element) && specifiers.some((specifier) => specifier.name.text === element.text);
	}

	/** Positions of the changed lists in the files as they are after all tasks. */
	private findChangedLists(): string[] {
		return Array.from(new Set(this.changedLists.map(({ file }) => file))).flatMap((file) => {
			const elements = new Set(this.changedLists.filter((list) => list.file === file).map((list) => list.elements));
			const positions: string[] = [];
			visit(parseScript(file, fs.readFileSync(file, 'utf8')), (node) => {
				if (ts.isArrayLiteralExpression(node) && elements.has(node.elements.map((element) => element.getText()).join(', '))) {
					positions.push(getPosition(node));
				}
			});
			return positions;
		});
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
