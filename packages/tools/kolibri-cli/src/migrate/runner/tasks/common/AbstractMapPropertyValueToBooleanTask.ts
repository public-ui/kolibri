import { MARKUP_EXTENSIONS } from '../../../../types';
import { isPropertyKebabCaseRegExp, isTagKebabCaseRegExp, logAndCreateError } from '../../../shares/reuse';
import { Edit } from '../../../shares/script';
import { editTags, findAttribute, getAttributeName, removeAttribute, replaceAttribute, Tag } from '../../../shares/tags';
import { AbstractTask, TaskOptions } from '../../abstract-task';

type BooleanMappingResult = 'false' | 'remove' | 'true';

export type BooleanPropertyValueMapping = {
	fromValue: string;
	result: BooleanMappingResult;
};

type BareSourceResult = BooleanMappingResult;

export abstract class AbstractMapPropertyValueToBooleanTask extends AbstractTask {
	protected constructor(
		identifier: string,
		title: string,
		private readonly tag: string,
		private readonly sourceProperty: string,
		private readonly targetProperty: string,
		private readonly mappings: BooleanPropertyValueMapping[],
		versionRange: string,
		dependentTasks: AbstractTask[] = [],
		private readonly preserveExistingTarget = false,
		private readonly bareSourceResult?: BareSourceResult,
		options: TaskOptions = {},
	) {
		super(identifier, title, MARKUP_EXTENSIONS, versionRange, dependentTasks, options);

		if (!isTagKebabCaseRegExp.test(tag)) {
			throw logAndCreateError(`Tag "${tag}" is not in kebab case.`);
		}
		if (!isPropertyKebabCaseRegExp.test(sourceProperty)) {
			throw logAndCreateError(`Source property "${sourceProperty}" is not in kebab case.`);
		}
		if (!isPropertyKebabCaseRegExp.test(targetProperty)) {
			throw logAndCreateError(`Target property "${targetProperty}" is not in kebab case.`);
		}
	}

	public run(baseDir: string): void {
		editTags(baseDir, this.tag, (tag) => this.getEdits(tag));
	}

	private getEdits(tag: Tag): Edit[] {
		const source = findAttribute(tag, this.sourceProperty);
		if (source === undefined) {
			return [];
		}
		const isBare = source.value === undefined;
		const result = isBare ? this.bareSourceResult : this.mappings.find(({ fromValue }) => fromValue === source.text)?.result;
		if (result === undefined) {
			return [];
		}
		if (result === 'remove' || (this.preserveExistingTarget && findAttribute(tag, this.targetProperty))) {
			return [removeAttribute(source)];
		}
		return [replaceAttribute(source, `${getAttributeName(tag, this.targetProperty)}=${tag.isComponent ? `{${result}}` : `"${result}"`}`)];
	}
}
