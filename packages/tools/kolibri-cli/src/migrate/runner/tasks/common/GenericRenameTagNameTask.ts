import fs from 'fs';
import ts from 'typescript';

import { COMPONENT_FILE_EXTENSIONS, CUSTOM_ELEMENT_FILE_EXTENSIONS, MARKUP_EXTENSIONS } from '../../../../types';
import { replaceInlineTemplates } from '../../../shares/inline-templates';
import { filterFilesByExt, isTagKebabCaseRegExp, kebabToCapitalCase, logAndCreateError, MODIFIED_FILES } from '../../../shares/reuse';
import { applyEdits, forEachScript, getImportedName, getNamedImports, visit } from '../../../shares/script';
import { AbstractTask, TaskOptions } from '../../abstract-task';

export class GenericRenameTagNameTask extends AbstractTask {
	private readonly componentRegExp: RegExp;
	private readonly componentImportRegExp: RegExp;
	private readonly componentNamedImportRegExp: RegExp;
	private readonly componentDefaultImportRegExp: RegExp;
	private readonly componentTypeImportRegExp: RegExp;
	private readonly componentRequireRegExp: RegExp;
	private readonly customElementRegExp: RegExp;

	private readonly newTagNameInCamelCase: string;
	private readonly oldTagNameInCamelCase: string;

	protected constructor(
		identifier: string,
		description: string,
		oldTagName: string,
		private readonly newTagName: string,
		versionRange: string,
		dependentTasks: AbstractTask[] = [],
		options: TaskOptions = {},
	) {
		super(identifier, description, MARKUP_EXTENSIONS, versionRange, dependentTasks, options);

		if (!isTagKebabCaseRegExp.test(oldTagName)) {
			throw logAndCreateError(`Old Tag "${oldTagName}" is not in kebab case.`);
		}

		if (!isTagKebabCaseRegExp.test(newTagName)) {
			throw logAndCreateError(`Old Tag "${newTagName}" is not in kebab case.`);
		}

		this.newTagNameInCamelCase = kebabToCapitalCase(newTagName);
		this.oldTagNameInCamelCase = kebabToCapitalCase(oldTagName);

		// Tag replacement in JSX: <KolButton ... /> → <KolButtonNew ... />
		this.componentRegExp = new RegExp(`([\\<\\/])${this.oldTagNameInCamelCase}(\\s+[^\\>]*|\\>)`, 'g');

		// Legacy: React/Vue adapter imports with package restriction
		this.componentImportRegExp = new RegExp(
			`([\\w {,\\r\\n]+)${this.oldTagNameInCamelCase}([, ]\\s+[\\r\\n\\w },]+'@public-ui\\/(?:react(?:-legacy|-v19)?|vue)')`,
			'g',
		);

		// ESM Named Imports: import { KolButton, ... } from '@public-ui/react';
		this.componentNamedImportRegExp = new RegExp(`(import\\s*{[^}]*?)\\b${this.oldTagNameInCamelCase}\\b([^}]*}\\s*from\\s*['"\`][^'"\`]*['"\`])`, 'g');

		// ESM Default Imports: import KolButton from '@public-ui/react';
		this.componentDefaultImportRegExp = new RegExp(`import\\s+${this.oldTagNameInCamelCase}\\s+(from\\s+['"\`][^'"\`]*['"\`])`, 'g');

		// TypeScript Type Imports: import type { KolButton } from '@public-ui/react';
		this.componentTypeImportRegExp = new RegExp(`(import\\s+type\\s*{[^}]*?)\\b${this.oldTagNameInCamelCase}\\b([^}]*}\\s*from\\s*['"\`][^'"\`]*['"\`])`, 'g');

		// CommonJS Requires: const { KolButton } = require('@public-ui/react');
		this.componentRequireRegExp = new RegExp(
			`((?:const|var|let)\\s*{[^}]*?)\\b${this.oldTagNameInCamelCase}\\b([^}]*}\\s*=\\s*require\\(['"\`][^'"\`]*['"\`]\\))`,
			'g',
		);

		// Custom element tag replacement in HTML: <kol-button ... /> → <kol-button-new ... />
		this.customElementRegExp = new RegExp(`([\\<\\/])${oldTagName}(\\s+[^\\>]*|\\>)`, 'g');
	}

	public run(baseDir: string): void {
		this.transpileComponentFileRename(baseDir);
		this.transpileCustomElementFileRename(baseDir);
		this.renameImports(baseDir);
		replaceInlineTemplates(baseDir, (template) => template.replace(this.customElementRegExp, `$1${this.newTagName}$2`));
	}

	/** Renames the component in scripts without JSX that import it from KoliBri, e.g. in the `imports` of an Angular component. */
	private renameImports(baseDir: string): void {
		forEachScript(baseDir, this.oldTagNameInCamelCase, (source, file) => {
			const isRenamed = COMPONENT_FILE_EXTENSIONS.some((extension) => file.endsWith(`.${extension}`));
			const specifier = getNamedImports(source, (name) => name.startsWith('@public-ui/')).find(
				(element) => getImportedName(element) === this.oldTagNameInCamelCase,
			);
			if (isRenamed || !specifier) {
				return;
			}
			const names: ts.Node[] = [];
			if (specifier.propertyName) {
				names.push(specifier.propertyName);
			} else {
				visit(source, (node) => {
					if (ts.isIdentifier(node) && node.text === this.oldTagNameInCamelCase && !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node)) {
						names.push(node);
					}
				});
			}
			applyEdits(
				file,
				names.map((node) => ({ start: node.getStart(), end: node.getEnd(), text: this.newTagNameInCamelCase })),
			);
		});
	}

	private transpileComponentFileRename(baseDir: string): void {
		filterFilesByExt(baseDir, COMPONENT_FILE_EXTENSIONS).forEach((file) => {
			const content = fs.readFileSync(file, 'utf8');
			let newContent = content;

			// Replace JSX/HTML tags
			newContent = newContent.replace(this.componentRegExp, `$1${this.newTagNameInCamelCase}$2`);

			// Replace ALL component name usages with a simple word-boundary pattern
			// This catches: imports, const/var/let declarations, function calls, type annotations, etc.
			newContent = newContent.replace(new RegExp(`\\b${this.oldTagNameInCamelCase}\\b`, 'g'), this.newTagNameInCamelCase);

			if (content !== newContent) {
				MODIFIED_FILES.add(file);
				fs.writeFileSync(file, newContent);
			}
		});
	}

	private transpileCustomElementFileRename(baseDir: string): void {
		filterFilesByExt(baseDir, CUSTOM_ELEMENT_FILE_EXTENSIONS).forEach((file) => {
			const content = fs.readFileSync(file, 'utf8');
			const newContent = content
				// Replacements
				.replace(this.customElementRegExp, `$1${this.newTagName}$2`);
			if (content !== newContent) {
				MODIFIED_FILES.add(file);
				fs.writeFileSync(file, newContent);
			}
		});
	}
}
