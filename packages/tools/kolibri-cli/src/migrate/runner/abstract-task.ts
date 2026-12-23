import semver from 'semver';

import { FILE_EXTENSIONS, FileExtension } from '../../types';
import { logAndCreateError } from '../shares/reuse';
import { TaskStatus } from './types';

export type TaskOptions = {
	taskDependencies?: AbstractTask[];
	description?: string;
	/** First major target version the task runs for, e.g. because older versions need the code the task removes. */
	appliesSinceMajor?: number;
	/** First major target version the task must not run for, e.g. because the component supports a removed property again. */
	obsoleteSinceMajor?: number;
};

export abstract class AbstractTask {
	private status: TaskStatus = 'pending';

	protected static readonly instances: Map<string, AbstractTask> = new Map();

	protected readonly description?: string;
	protected readonly appliesSinceMajor?: number;
	protected readonly obsoleteSinceMajor?: number;

	protected constructor(
		protected readonly identifier: string,
		protected readonly title: string,
		protected readonly extensions: FileExtension[],
		protected readonly versionRange: string,
		protected readonly taskDependencies: AbstractTask[] = [],
		options: TaskOptions = {},
	) {
		this.description = options.description;
		this.appliesSinceMajor = options.appliesSinceMajor;
		this.obsoleteSinceMajor = options.obsoleteSinceMajor;
		this.extensions = this.extensions.filter((ext) => FILE_EXTENSIONS.includes(ext));

		if (!semver.validRange(this.versionRange)) {
			throw logAndCreateError(`[${this.identifier}] Invalid semver range version: ${this.versionRange}`);
		}
	}

	public getTaskDependencies(): AbstractTask[] {
		return this.taskDependencies;
	}

	public getDescription(): string | undefined {
		return this.description;
	}

	public getIdentifier(): string {
		return this.identifier;
	}

	public setStatus(status: TaskStatus): void {
		this.status = status;
	}

	public getStatus(): TaskStatus {
		return this.status;
	}

	public getTitle(): string {
		return this.title;
	}

	public getVersionRange(): string {
		return this.versionRange;
	}

	public getAppliesSinceMajor(): number | undefined {
		return this.appliesSinceMajor;
	}

	public getObsoleteSinceMajor(): number | undefined {
		return this.obsoleteSinceMajor;
	}

	public abstract run(baseDir: string): void;

	/**
	 * Reports what the task leaves to the developer. Runs after all tasks and the formatting, so the positions match the files.
	 */
	public report(baseDir: string): void {
		void baseDir;
	}
}
