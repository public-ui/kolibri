import chalk from 'chalk';
import fs from 'fs';
import path from 'path';
import semver from 'semver';

import { Configuration, Migrate } from '../../types';
import { logAndCreateError } from '../shares/reuse';
import { AbstractTask } from './abstract-task';

const MIN_VERSION_OF_PUBLIC_UI = '1.4.2';

/**
 * Displays a progress bar in the console.
 * @param {number} current Current progress
 * @param {number} total Total items
 * @param {string} title Optional title
 */
function displayProgressBar(current: number, total: number, title: string = ''): void {
	const barLength = 30;
	// Clamp to 100 % so the bar stays valid even if the counter overshoots `total`
	// (e.g. when tasks are revisited during iteration). Prevents `String.repeat(-1)`.
	const percentage = total === 0 ? 0 : Math.min(100, (current / total) * 100);
	const filledLength = total === 0 ? 0 : Math.min(barLength, Math.round((barLength * current) / total));
	const emptyLength = barLength - filledLength;

	const bar = chalk.green('█'.repeat(filledLength)) + chalk.gray('░'.repeat(emptyLength));
	const percentStr = percentage.toFixed(0).padStart(3, ' ');

	// Bestimme die maximale Ziffernzahl des totals
	const totalDigits = total.toString().length;
	const currentStr = current.toString().padStart(totalDigits, ' ');
	const taskStr = `${currentStr}/${total}`;

	const titleStr = title ? ` ${title}` : '';
	process.stdout.write(`\r${bar} ${percentStr}% [${taskStr}]${titleStr}`);
}

export class TaskRunner {
	private readonly tasks: Map<string, AbstractTask> = new Map();
	private baseDir: string = '/';
	private cliVersion: string = '0.0.0';
	private projectVersion: string = '0.0.0';
	private readonly config: Configuration = {
		migrate: {
			tasks: {},
		},
	};
	private completedTasks: number = 0;

	public constructor(baseDir: string, cliVersion: string, projectVersion: string, config: Configuration) {
		this.setBaseDir(baseDir);
		this.setCliVersion(cliVersion);
		this.setProjectVersion(projectVersion);
		this.setConfig({ ...config }); // clone config
	}

	private setBaseDir(baseDir: string): void {
		if (!fs.existsSync(path.resolve(process.cwd(), baseDir))) {
			throw logAndCreateError(`Base directory "${baseDir}" does not exist`);
		}
		this.baseDir = baseDir;
	}

	private setCliVersion(version: string): void {
		if (semver.valid(version) === null) {
			throw logAndCreateError(`Invalid CLI version: ${version}`);
		}
		this.cliVersion = version;
	}

	public setProjectVersion(version: string): void {
		if (semver.valid(version) === null) {
			throw logAndCreateError(`Invalid project version: ${version}`);
		}
		if (this.projectVersion !== version) {
			this.projectVersion = version;
		}
	}

	private setConfig(config: Configuration): void {
		if (config.migrate?.tasks) {
			this.config.migrate!.tasks = {
				...this.config.migrate!.tasks,
				...config.migrate?.tasks,
			};
		}
	}

	public registerTasks(tasks: AbstractTask[]): void {
		tasks.forEach((task) => {
			const taskDependencies = task.getTaskDependencies();
			if (taskDependencies.length > 0) {
				this.registerTasks(taskDependencies);
			}
			if (
				semver.gtr(this.projectVersion, task.getVersionRange(), {
					includePrerelease: true,
				})
			) {
				console.log(
					`Task "${task.getTitle()}" will be excluded. The current version (${
						this.projectVersion
					}) is greater than the task version range (${task.getVersionRange()}).`,
				);
				this.config.migrate!.tasks[task.getIdentifier()] = false;
			} else if (
				semver.ltr(this.cliVersion, task.getVersionRange(), {
					includePrerelease: true,
				})
			) {
				console.log(
					`Task "${task.getTitle()}" will be excluded. The target version (${
						this.cliVersion
					}) is lower than the task version range (${task.getVersionRange()}).`,
				);
				this.config.migrate!.tasks[task.getIdentifier()] = false;
			} else if (semver.major(this.cliVersion) < (task.getAppliesSinceMajor() ?? 0)) {
				console.log(`Task "${task.getTitle()}" will be excluded. It applies to target versions since ${task.getAppliesSinceMajor()}.0.0 (${this.cliVersion}).`);
				this.config.migrate!.tasks[task.getIdentifier()] = false;
			} else if (semver.major(this.cliVersion) >= (task.getObsoleteSinceMajor() ?? Infinity)) {
				console.log(
					`Task "${task.getTitle()}" will be excluded. It is obsolete for target versions since ${task.getObsoleteSinceMajor()}.0.0 (${this.cliVersion}).`,
				);
				this.config.migrate!.tasks[task.getIdentifier()] = false;
			} else {
				this.tasks.set(task.getIdentifier(), task);
			}
		});
	}

	private registerTask(task: AbstractTask): void {
		this.registerTasks([task]);
	}

	private runTask(task: AbstractTask): void {
		if (this.config.migrate?.tasks[task.getIdentifier()] === false) {
			task.setStatus('skipped');
		} else {
			(this.config.migrate as unknown as Migrate).tasks[task.getIdentifier()] = true;

			const isProjectVersionGreater = semver.gtr(this.projectVersion, task.getVersionRange(), {
				includePrerelease: true,
			});
			const isCliVersionLower = semver.ltr(this.cliVersion, task.getVersionRange(), {
				includePrerelease: true,
			});

			if (task.getStatus() === 'pending' && !isProjectVersionGreater && !isCliVersionLower) {
				// task.setStatus('running'); only of the task is async
				if (!this.tasks.has(task.getIdentifier())) {
					this.registerTask(task);
				}
				task.run(this.baseDir);
				task.setStatus('done');
			}
		}
	}

	private dependentTaskRun(task: AbstractTask, taskDependencies: AbstractTask[]) {
		taskDependencies.forEach((dependentTask) => {
			this.dependentTaskRun(dependentTask, dependentTask.getTaskDependencies());
		});
		// A dependency that is excluded for the current version range ends up as `'skipped'`.
		// Such dependencies must not block an otherwise applicable dependent task from running.
		if (taskDependencies.length === 0 || taskDependencies.every((dependentTask) => ['done', 'skipped'].includes(dependentTask.getStatus()))) {
			displayProgressBar(this.completedTasks, this.tasks.size, task.getTitle());
			// Only count a task once and only if it is actually part of the progress total:
			// tasks revisited by `Map.forEach`, or dependencies excluded from `this.tasks`,
			// would otherwise push `completedTasks` past `tasks.size`.
			const wasPending = task.getStatus() === 'pending';
			this.runTask(task);
			if (wasPending && this.tasks.has(task.getIdentifier())) {
				this.completedTasks++;
			}
		}
	}

	public run(): void {
		this.completedTasks = 0;

		displayProgressBar(0, this.tasks.size);

		this.tasks.forEach((task) => {
			this.dependentTaskRun(task, task.getTaskDependencies());
		});

		displayProgressBar(this.tasks.size, this.tasks.size);

		if (this.tasks.size > 0) {
			console.log(); // New line after progress bar
		}
	}

	public report(): void {
		this.tasks.forEach((task) => {
			if (task.getStatus() === 'done') {
				task.report(this.baseDir);
			}
		});
	}

	public getPendingMinVersion(): string {
		let version: string = this.cliVersion;
		this.tasks.forEach((task) => {
			if (task.getStatus() === 'pending') {
				const minVersion = semver.minVersion(task.getVersionRange())?.raw ?? this.cliVersion;
				if (semver.gt(version, minVersion)) {
					version = minVersion;
				}
			}
		});
		return semver.maxSatisfying([version], `>=${MIN_VERSION_OF_PUBLIC_UI}`) ?? MIN_VERSION_OF_PUBLIC_UI;
	}

	public getStatus(outline = false): {
		done: number;
		pending: number;
		total: number;
		nextVersion: string | null;
		config: Configuration;
	} {
		let done = 0;
		let pending = 0;
		this.tasks.forEach((task) => {
			switch (task.getStatus()) {
				case 'done':
					done++;
					break;
				case 'pending':
					pending++;
					break;
			}
			if (outline) {
				const status = task.getStatus();
				console.log(`- ${task.getTitle()}:`, status === 'done' ? chalk.green(status) : chalk.yellow(status));
			}
		});
		return {
			done: done,
			pending: pending,
			total: this.tasks.size,
			nextVersion: this.getPendingMinVersion(),
			config: this.config,
		};
	}
}
