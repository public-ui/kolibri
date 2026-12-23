import { MARKUP_EXTENSIONS } from '../../../../types';
import { isPropertyKebabCaseRegExp, isTagKebabCaseRegExp, logAndCreateError } from '../../../shares/reuse';
import { editTags, findAttributes, replaceAttribute, toAttributeValue } from '../../../shares/tags';
import { AbstractTask, TaskOptions } from '../../abstract-task';

export class GenericUpdatePropertyValueTask extends AbstractTask {
	public constructor(
		identifier: string,
		description: string,
		private readonly tag: string,
		private readonly property: string,
		private readonly oldValue: string,
		private readonly newValue: string,
		versionRange: string,
		dependentTasks: AbstractTask[] = [],
		options: TaskOptions = {},
	) {
		super(identifier, description, MARKUP_EXTENSIONS, versionRange, dependentTasks, options);

		if (!isTagKebabCaseRegExp.test(tag)) {
			throw logAndCreateError(`Tag "${tag}" is not in kebab case.`);
		}
		if (!isPropertyKebabCaseRegExp.test(property)) {
			throw logAndCreateError(`Property "${property}" is not in kebab case.`);
		}
	}

	public run(baseDir: string): void {
		editTags(baseDir, this.tag, (tag) =>
			findAttributes(tag, this.property)
				.filter(({ text }) => text === this.oldValue)
				.map((attribute) => replaceAttribute(tag, attribute, this.property, toAttributeValue(tag, attribute, this.newValue))),
		);
	}
}
