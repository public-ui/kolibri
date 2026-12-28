import path from 'path';
import ts from 'typescript';

import { FileExtension, MARKUP_EXTENSIONS } from '../../../../types';
import { getBreakingChangesUrl } from '../../../shares/docs';
import { filterFilesByExt, kebabToCapitalCase, reportPositions } from '../../../shares/reuse';
import { findLines, findStringLiterals, forEachScript, getImportedName, getNamedImports, getPosition, visit } from '../../../shares/script';
import { AbstractTask } from '../../abstract-task';

/**
 * Reports the usages of a component or service that was removed. The replacement depends on the application, so the
 * task changes no code.
 */
export class ReportRemovedComponentTask extends AbstractTask {
	private constructor(
		identifier: string,
		public readonly tag: string,
		private readonly replacement: string,
		private readonly removedInMajor: number,
		private readonly exportNames: string[],
	) {
		super(identifier, `Report usages of the removed "${tag}" component`, MARKUP_EXTENSIONS, `<${removedInMajor}`, [], {
			appliesSinceMajor: removedInMajor,
		});
	}

	/**
	 * @param exportNames further exports of the KoliBri packages that were removed together with the component
	 */
	public static getInstance(tag: string, removedInMajor: number, replacement: string, exportNames: string[] = []): ReportRemovedComponentTask {
		const identifier = `${tag}-report-removed-component`;
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new ReportRemovedComponentTask(identifier, tag, replacement, removedInMajor, exportNames));
		}
		return this.instances.get(identifier) as ReportRemovedComponentTask;
	}

	/** Names of the exports the task reports. */
	public get names(): string[] {
		return [kebabToCapitalCase(this.tag), ...this.exportNames];
	}

	public run(): void {}

	public report(baseDir: string): void {
		const component = kebabToCapitalCase(this.tag);
		const positions = new Set<string>();

		this.names.forEach((name) => {
			forEachScript(baseDir, name, (source) => {
				getNamedImports(source, (specifier) => specifier.startsWith('@public-ui/'))
					.filter((specifier) => getImportedName(specifier) === name)
					.forEach((specifier) => positions.add(getPosition(specifier)));
			});
		});
		[component, this.tag].forEach((tagName) => {
			forEachScript(baseDir, tagName, (source) => {
				visit(source, (node) => {
					if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && node.tagName.getText() === tagName) {
						positions.add(getPosition(node));
					}
				});
			});
		});
		findStringLiterals(baseDir, this.tag).forEach((position) => positions.add(position));
		const templates: FileExtension[] = ['html', 'ts', 'vue', 'xhtml'];
		filterFilesByExt(path.resolve(process.cwd(), baseDir), templates).forEach((file) => {
			findLines(file, new RegExp(`<(${component}|${this.tag})(?![\\w-])`)).forEach((position) => positions.add(position));
		});

		reportPositions(
			`"${this.tag}" was removed in version ${this.removedInMajor}. ${this.replacement}`,
			Array.from(positions),
			getBreakingChangesUrl(this.removedInMajor),
		);
	}
}
