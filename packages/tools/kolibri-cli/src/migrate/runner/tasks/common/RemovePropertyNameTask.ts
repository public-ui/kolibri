import { getRemoveMode } from '../../../shares/reuse';
import { editTags, findAttributes, removeAttribute } from '../../../shares/tags';
import { AbstractTask, TaskOptions } from '../../abstract-task';
import { GenericRenamePropertyTask } from './GenericRenamePropertyTask';

export class RemovePropertyNameTask extends GenericRenamePropertyTask {
	protected constructor(identifier: string, tag: string, property: string, versionRange: string, dependentTasks?: AbstractTask[], options?: TaskOptions) {
		super(identifier, `Remove property "${property}" of "${tag}" component`, tag, property, `data-removed-${property}`, versionRange, dependentTasks, options);
	}

	public static getInstance(
		tag: string,
		property: string,
		versionRange: string,
		dependentTasks: AbstractTask[] = [],
		options: TaskOptions = {},
	): RemovePropertyNameTask {
		const identifier = `${tag}-remove-property-${property}`;
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new RemovePropertyNameTask(identifier, tag, property, versionRange, dependentTasks, options));
		}
		return this.instances.get(identifier) as RemovePropertyNameTask;
	}

	public run(baseDir: string): void {
		if (getRemoveMode() === 'delete') {
			// Deletes the properties an earlier run has marked, too.
			editTags(baseDir, this.tag, (tag) =>
				[this.oldProperty, `data-removed-${this.oldProperty}`].flatMap((property) => findAttributes(tag, property)).map(removeAttribute),
			);
		} else {
			super.run(baseDir);
		}
	}
}
