import { MARKUP_EXTENSIONS } from '../../../../types';
import { isPropertyKebabCaseRegExp, isTagKebabCaseRegExp, logAndCreateError } from '../../../shares/reuse';
import { editTags, findAttributes, getAttributeName, renameAttribute } from '../../../shares/tags';
import { AbstractTask, TaskOptions } from '../../abstract-task';

export class GenericRenamePropertyTask extends AbstractTask {
	protected constructor(
		identifier: string,
		description: string,
		protected readonly tag: string,
		protected readonly oldProperty: string,
		private readonly newProperty: string,
		versionRange: string,
		dependentTasks: AbstractTask[] = [],
		options: TaskOptions = {},
	) {
		super(identifier, description, MARKUP_EXTENSIONS, versionRange, dependentTasks, options);

		if (!isTagKebabCaseRegExp.test(tag)) {
			throw logAndCreateError(`Tag "${tag}" is not in kebab case.`);
		}
		if (!isPropertyKebabCaseRegExp.test(oldProperty)) {
			throw logAndCreateError(`Old property "${oldProperty}" is not in kebab case.`);
		}
		if (!isPropertyKebabCaseRegExp.test(newProperty)) {
			throw logAndCreateError(`New property "${newProperty}" is not in kebab case.`);
		}
	}

	public run(baseDir: string): void {
		editTags(baseDir, this.tag, (tag) =>
			findAttributes(tag, this.oldProperty).map((attribute) => renameAttribute(attribute, getAttributeName(tag, this.newProperty))),
		);
	}
}
