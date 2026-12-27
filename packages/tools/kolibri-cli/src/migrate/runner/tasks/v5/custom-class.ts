import { MARKUP_EXTENSIONS } from '../../../../types';
import { getBreakingChangesUrl } from '../../../shares/docs';
import { filterFilesByExt, POST_MESSAGES, reportPositions } from '../../../shares/reuse';
import { Edit, findLines, SCRIPT_FILE_EXTENSIONS } from '../../../shares/script';
import { editTags, findAttribute, removeAttribute, renameAttribute, Tag } from '../../../shares/tags';
import { AbstractTask } from '../../abstract-task';
import { RemovePropertyNameTask } from '../common/RemovePropertyNameTask';

/**
 * Moves the value of `_custom-class` to `_variant` where `_variant="custom"` activates it. The class of the variant has
 * a prefix, so the task lists the selectors a theme has to rename.
 */
class MoveCustomClassToVariantTask extends AbstractTask {
	private readonly selectors = new Set<string>();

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
		this.selectors.clear();
		editTags(baseDir, this.tag, (tag) => this.getEdits(tag));
	}

	private getEdits(tag: Tag): Edit[] {
		const customClass = findAttribute(tag, '_custom-class');
		const variant = findAttribute(tag, '_variant');
		if (!customClass?.value || customClass.text === '' || variant?.text !== 'custom') {
			return [];
		}
		this.selectors.add(
			customClass.text === undefined
				? `the values of "${customClass.value}" get the prefix "${this.classPrefix}"`
				: `".${customClass.text}" → ".${this.classPrefix}${customClass.text}"`,
		);
		return [removeAttribute(variant), renameAttribute(tag, customClass, '_variant')];
	}

	public report(): void {
		if (this.selectors.size > 0) {
			POST_MESSAGES.add({
				docs: getBreakingChangesUrl(5),
				message: `"_customClass" of "${this.tag}" was moved to "_variant". Rename the selectors in your theme: ${Array.from(this.selectors).join(', ')}`,
				type: 'warn',
			});
		}
	}
}

/** Reports `_customClass` in objects, e.g. of `_smartButton`, in scripts as well as in templates. */
class ReportCustomClassOfObjectsTask extends AbstractTask {
	private constructor(identifier: string) {
		super(identifier, 'Report "_customClass" of objects with button properties', [...MARKUP_EXTENSIONS, ...SCRIPT_FILE_EXTENSIONS], '<5', [], {
			appliesSinceMajor: 5,
		});
	}

	public static getInstance(): ReportCustomClassOfObjectsTask {
		const identifier = 'report-custom-class-of-objects';
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new ReportCustomClassOfObjectsTask(identifier));
		}
		return this.instances.get(identifier) as ReportCustomClassOfObjectsTask;
	}

	public run(): void {}

	public report(baseDir: string): void {
		const files = new Set(filterFilesByExt(baseDir, this.extensions));
		reportPositions(
			'Objects do not support "_customClass" anymore. Use "_variant" with the name of the class for a button; the "_pagination" of a table has no replacement:',
			Array.from(files).flatMap((file) => findLines(file, /(?<![\w.-])_customClass['"]?\s*[:,}]/)),
			getBreakingChangesUrl(5),
		);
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

export const ReplaceCustomClassTasks: AbstractTask[] = [...MoveCustomClassTasks, ...RemoveCustomClassTasks, ReportCustomClassOfObjectsTask.getInstance()];
