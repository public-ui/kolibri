import ts from 'typescript';

import { MARKUP_EXTENSIONS } from '../../../../types';
import { getBreakingChangesUrl } from '../../../shares/docs';
import { POST_MESSAGES } from '../../../shares/reuse';
import { Edit, visit } from '../../../shares/script';
import { editTags, findAttribute, removeAttribute, renameAttribute, Tag } from '../../../shares/tags';
import { AbstractTask } from '../../abstract-task';
import { RemovePropertyNameTask } from '../common/RemovePropertyNameTask';
import { ReportCodeTask } from '../common/ReportCodeTask';

/**
 * Moves the value of `_custom-class` to `_variant` where `_variant="custom"` activates it. The class of the variant has
 * a prefix, so the task lists the selectors a theme has to rename.
 */
class MoveCustomClassToVariantTask extends AbstractTask {
	private readonly classNames = new Set<string>();

	private constructor(
		identifier: string,
		private readonly tag: string,
		private readonly classPrefix: string,
		versionRange: string,
	) {
		super(identifier, `Move property "_custom-class" of "${tag}" component to "_variant"`, MARKUP_EXTENSIONS, versionRange);
	}

	public static getInstance(tag: string, classPrefix: string, versionRange: string): MoveCustomClassToVariantTask {
		const identifier = `${tag}-move-custom-class-to-variant`;
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new MoveCustomClassToVariantTask(identifier, tag, classPrefix, versionRange));
		}
		return this.instances.get(identifier) as MoveCustomClassToVariantTask;
	}

	public run(baseDir: string): void {
		this.classNames.clear();
		editTags(baseDir, this.tag, (tag) => this.getEdits(tag));
	}

	private getEdits(tag: Tag): Edit[] {
		const customClass = findAttribute(tag, '_custom-class');
		const variant = findAttribute(tag, '_variant');
		if (!customClass?.value || customClass.text === '' || variant?.text !== 'custom') {
			return [];
		}
		customClass.text
			?.split(/\s+/)
			.filter(Boolean)
			.forEach((className) => this.classNames.add(className));
		return [removeAttribute(variant), renameAttribute(tag, customClass, '_variant')];
	}

	public report(): void {
		if (this.classNames.size > 0) {
			const selectors = Array.from(this.classNames, (className) => `".${className}" → ".${this.classPrefix}${className}"`);
			POST_MESSAGES.add({
				docs: getBreakingChangesUrl(5),
				message: `"_customClass" of "${this.tag}" was moved to "_variant". Rename the selectors in your theme: ${selectors.join(', ')}`,
				type: 'warn',
			});
		}
	}
}

const MoveCustomClassTasks = [
	['kol-button', 'kol-button--'],
	['kol-link-button', 'kol-link--'],
	['kol-popover-button', 'kol-button--'],
	['kol-split-button', 'kol-button--'],
].map(([tag, classPrefix]) => MoveCustomClassToVariantTask.getInstance(tag, classPrefix, '^5'));

const RemoveCustomClassTasks = ['kol-button', 'kol-link-button', 'kol-pagination', 'kol-popover-button', 'kol-split-button'].map((tag) =>
	RemovePropertyNameTask.getInstance(tag, '_custom-class', '^5', MoveCustomClassTasks),
);

const ReportCustomClassOfObjects = ReportCodeTask.getInstance('report-custom-class-of-objects', {
	find: (source) => {
		const properties: ts.Node[] = [];
		visit(source, (node) => {
			if ((ts.isPropertyAssignment(node) || ts.isShorthandPropertyAssignment(node)) && /^['"]?_customClass['"]?$/.test(node.name.getText())) {
				properties.push(node);
			}
		});
		return properties;
	},
	keyword: '_customClass',
	message: 'Objects with button properties do not support "_customClass" anymore. Use "_variant" with the name of the class:',
	removedInMajor: 5,
	title: 'Report "_customClass" of objects with button properties',
});

export const ReplaceCustomClassTasks: AbstractTask[] = [...MoveCustomClassTasks, ...RemoveCustomClassTasks, ReportCustomClassOfObjects];
