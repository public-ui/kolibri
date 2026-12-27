import fs from 'fs';
import semver from 'semver';
import ts from 'typescript';

import { COMPONENT_FILE_EXTENSIONS, MARKUP_EXTENSIONS } from '../../../../types';
import { getBreakingChangesUrl } from '../../../shares/docs';
import {
	filterFilesByExt,
	isTagKebabCaseRegExp,
	kebabToCapitalCase,
	logAndCreateError,
	MODIFIED_FILES,
	POST_MESSAGES,
	reportPositions,
} from '../../../shares/reuse';
import { Edit, findStringLiterals } from '../../../shares/script';
import { editTags, Tag } from '../../../shares/tags';
import { AbstractTask, TaskOptions } from '../../abstract-task';

/** Whether the element is a value instead of a child of another element, so a comment alone would leave a gap in the code. */
const isExpression = (jsx: Tag['jsx']): boolean => jsx !== undefined && !ts.isJsxElement(jsx.parent) && !ts.isJsxFragment(jsx.parent);

/** Turns the element into a comment, so its content stays in the code. A `*\/` in the element would end the comment early. */
function commentOut({ end, jsx, start }: Tag): Edit[] {
	if (jsx) {
		const comment = `/* ${jsx.getText().replace(/\*\//g, '*\\/')} */`;
		return [{ start, end, text: isExpression(jsx) ? `null ${comment}` : `{${comment}}` }];
	}
	return [
		{ start, end: start, text: '<!-- ' },
		{ start: end, end, text: ' -->' },
	];
}

/**
 * Comments out every tag usage of a component that was removed without a replacement, so the content of the
 * application stays: paired and self-closing JSX elements and custom-element tags in markup. The component's imports
 * are removed, because the target version does not export it anymore. The tag as a text, e.g. in an aliased
 * declaration, stays unchanged and appears in the report; other references, such as manual instantiations, are pointed
 * out by the compiler.
 */
export class GenericRemoveTagNameTask extends AbstractTask {
	private readonly componentSoleImportRegExp: RegExp;
	private readonly componentSoleRequireRegExp: RegExp;
	private readonly componentImportStatementRegExp: RegExp;
	private readonly componentRequireStatementRegExp: RegExp;
	private readonly componentDefaultImportRegExp: RegExp;

	private readonly oldTagNameInCamelCase: string;

	protected constructor(
		identifier: string,
		description: string,
		private readonly oldTagName: string,
		versionRange: string,
		dependentTasks: AbstractTask[] = [],
		options: TaskOptions = {},
		private readonly removalNotice?: string,
	) {
		super(identifier, description, MARKUP_EXTENSIONS, versionRange, dependentTasks, options);

		if (!isTagKebabCaseRegExp.test(oldTagName)) {
			throw logAndCreateError(`Old Tag "${oldTagName}" is not in kebab case.`);
		}

		this.oldTagNameInCamelCase = kebabToCapitalCase(oldTagName);

		// Named or type import with the removed component as its only member.
		this.componentSoleImportRegExp = new RegExp(
			`import\\s+(?:type\\s+)?{\\s*${this.oldTagNameInCamelCase}\\s*}\\s*from\\s*['"\`][^'"\`]*['"\`];?\\r?\\n?`,
			'g',
		);

		// Require destructuring with the removed component as its only member.
		this.componentSoleRequireRegExp = new RegExp(
			`(?:const|var|let)\\s*{\\s*${this.oldTagNameInCamelCase}\\s*}\\s*=\\s*require\\(\\s*['"\`][^'"\`]*['"\`]\\s*\\);?\\r?\\n?`,
			'g',
		);

		// Remaining import statement to strip the removed member from.
		this.componentImportStatementRegExp = new RegExp(`import\\s+(?:type\\s+)?{[^}]*}\\s*from\\s*['"\`][^'"\`]*['"\`];?`, 'g');

		// Remaining require destructuring to strip the removed member from.
		this.componentRequireStatementRegExp = new RegExp(`(?:const|var|let)\\s*{[^}]*}\\s*=\\s*require\\(\\s*['"\`][^'"\`]*['"\`]\\s*\\);?`, 'g');

		// Default import.
		this.componentDefaultImportRegExp = new RegExp(`import\\s+${this.oldTagNameInCamelCase}\\s+from\\s*['"\`][^'"\`]*['"\`];?\\r?\\n?`, 'g');
	}

	public run(baseDir: string): void {
		const modifiedFiles = editTags(baseDir, this.oldTagName, commentOut);

		if (this.removeImports(baseDir) + modifiedFiles > 0) {
			POST_MESSAGES.add({
				message: `The "${this.oldTagName}" component was removed without a replacement. Its usages were commented out and its imports removed; decide how the application replaces them and delete the comments.${this.removalNotice ? ` ${this.removalNotice}` : ''}`,
				type: 'warn',
			});
		}
	}

	public report(baseDir: string): void {
		reportPositions(
			`"${this.oldTagName}" is used as a text, e.g. as the tag of a component alias. The migration did not change these usages, because the code around them decides how they render; replace them.`,
			findStringLiterals(baseDir, this.oldTagName),
			getBreakingChangesUrl(semver.minVersion(this.getVersionRange())?.major ?? 5),
		);
	}

	private removeImports(baseDir: string): number {
		let modifiedFiles = 0;
		filterFilesByExt(baseDir, COMPONENT_FILE_EXTENSIONS).forEach((file) => {
			const content = fs.readFileSync(file, 'utf8');
			const newContent = content
				.replace(this.componentSoleImportRegExp, '')
				.replace(this.componentDefaultImportRegExp, '')
				.replace(this.componentSoleRequireRegExp, '')
				.replace(this.componentImportStatementRegExp, (statement: string) => this.removeImportMember(statement))
				.replace(this.componentRequireStatementRegExp, (statement: string) => this.removeImportMember(statement));
			if (content !== newContent) {
				MODIFIED_FILES.add(file);
				fs.writeFileSync(file, newContent);
				modifiedFiles++;
			}
		});
		return modifiedFiles;
	}

	private removeImportMember(statement: string): string {
		// A leading member loses its trailing comma, a trailing member its leading one — one optional-comma
		// pattern would swallow both commas of a middle member and leave `{ A B }` behind.
		const withoutMember = statement
			.replace(new RegExp(`\\b${this.oldTagNameInCamelCase}\\b\\s*,\\s*`, 'g'), '')
			.replace(new RegExp(`,\\s*\\b${this.oldTagNameInCamelCase}\\b`, 'g'), '');
		// The removed component was the only member, so the statement imports nothing anymore.
		if (/{\s*}/.test(withoutMember)) {
			return '';
		}
		return withoutMember;
	}
}
