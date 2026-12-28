import merge from 'deepmerge';
import fs from 'fs';
import path from 'path';
import { isDeepStrictEqual } from 'util';
import { MODIFIED_FILES, POST_MESSAGES, logAndCreateError } from '../../../shares/reuse';
import { AbstractTask, TaskOptions } from '../../abstract-task';

/**
 * Adds values to the `package.json` of the project. A value the project already defines is kept.
 */
export class JsonTask extends AbstractTask {
	private constructor(
		identifier: string,
		private readonly key: string,
		private readonly json: Record<string, unknown>,
		versionRange: string,
		dependentTasks: AbstractTask[] = [],
		options: TaskOptions = {},
	) {
		super(identifier, `Reconfigure "${key}" in package.json of your project.`, [], versionRange, dependentTasks, options);

		if (typeof key !== 'string') {
			throw logAndCreateError(`Key of task "${this.identifier}" is not a string.`);
		}

		try {
			JSON.stringify(json);
		} catch {
			throw logAndCreateError(`Value of task "${this.identifier}" is not able to stringify (JSON).`);
		}
	}

	public static getInstance(
		key: string,
		json: Record<string, unknown>,
		versionRange: string,
		dependentTasks: AbstractTask[] = [],
		options: TaskOptions = {},
	): JsonTask {
		const identifier = `package.json-reconfigure-${key}`;
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new JsonTask(identifier, key, json, versionRange, dependentTasks, options));
		}
		return this.instances.get(identifier) as JsonTask;
	}

	public run(): void {
		const configPath = path.join(process.cwd(), 'package.json');
		if (fs.existsSync(configPath)) {
			try {
				const project = JSON.parse(fs.readFileSync(configPath, 'utf8')) as Record<string, unknown>;
				const fileContent = merge(this.json, project);
				if (!isDeepStrictEqual(fileContent, merge(project, this.json))) {
					POST_MESSAGES.add({
						message: `Your package.json already defines "${this.key}", it was kept. Check whether it covers: ${JSON.stringify(this.json)}`,
						type: 'warn',
					});
				}
				if (!isDeepStrictEqual(fileContent, project)) {
					fs.writeFileSync(configPath, JSON.stringify(merge(project, fileContent, { arrayMerge: (_, source: unknown[]) => source }), null, 2));
					MODIFIED_FILES.add(configPath);
				}
			} catch (e) {
				// empty
			}
		}
	}
}
