import { MARKUP_EXTENSIONS } from '../../../../types';
import { isTagKebabCaseRegExp, logAndCreateError } from '../../../shares/reuse';
import { editTags, findAttribute, isEmptyLabel, removeAttribute, renameAttribute } from '../../../shares/tags';
import { AbstractTask } from '../../abstract-task';

const EXPERT_SLOT = /\bslot=(?:["']expert["']|{\s*["'`]expert["'`]\s*})/;

/**
 * Renames "_aria-label" to "_label" where the label is missing or empty. A text in "_label" would hide the
 * content of an expert slot, so a tag with an expert slot keeps its properties.
 */
export class MoveAriaLabelToLabelTask extends AbstractTask {
	private constructor(
		identifier: string,
		private readonly tag: string,
		versionRange: string,
	) {
		super(identifier, `Move property "_aria-label" to an empty "_label" of "${tag}" component`, MARKUP_EXTENSIONS, versionRange);

		if (!isTagKebabCaseRegExp.test(tag)) {
			throw logAndCreateError(`Tag "${tag}" is not in kebab case.`);
		}
	}

	public static getInstance(tag: string, versionRange: string): MoveAriaLabelToLabelTask {
		const identifier = `${tag}-move-property-aria-label-to-label`;
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new MoveAriaLabelToLabelTask(identifier, tag, versionRange));
		}
		return this.instances.get(identifier) as MoveAriaLabelToLabelTask;
	}

	public run(baseDir: string): void {
		editTags(baseDir, this.tag, (tag) => {
			const ariaLabel = findAttribute(tag, '_aria-label');
			const label = findAttribute(tag, '_label');
			if (ariaLabel === undefined || !isEmptyLabel(label) || (label === undefined && tag.hasSpread) || EXPERT_SLOT.test(tag.content)) {
				return [];
			}
			return [...(label ? [removeAttribute(label)] : []), renameAttribute(tag, ariaLabel, '_label')];
		});
	}
}
