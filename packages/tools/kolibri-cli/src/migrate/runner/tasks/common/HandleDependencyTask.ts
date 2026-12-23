import fs from 'fs';
import path from 'path';

import { MODIFIED_FILES } from '../../../shares/reuse';
import { AbstractTask, TaskOptions } from '../../abstract-task';

const DEPENDENCY_SECTIONS = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'] as const;

type PackageJsonContent = Partial<Record<(typeof DEPENDENCY_SECTIONS)[number], Record<string, string>>>;

/**
 * Adds missing dependencies to the `package.json` of the project. The migration installs them once at the
 * end, together with the target version of KoliBri. A dependency that any section already declares keeps
 * its section and version.
 */
export class HandleDependencyTask extends AbstractTask {
	protected constructor(
		identifier: string,
		title: string,
		private readonly dependencies: Record<string, string>,
		private readonly devDependencies: Record<string, string>,
		versionRange: string,
		dependentTasks?: AbstractTask[],
		options?: TaskOptions,
	) {
		super(identifier, title, [], versionRange, dependentTasks, options);
	}

	public static getInstance(
		dependencies: Record<string, string>,
		devDependencies: Record<string, string>,
		versionRange: string,
		dependentTasks: AbstractTask[] = [],
		options: TaskOptions = {},
	): HandleDependencyTask {
		const identifier = `add-${Object.keys(dependencies).join(',')}-${Object.keys(devDependencies).join(',')}`;
		const title = `Add dependency "${Object.keys(dependencies).join(', ')}" and devDependency "${Object.keys(devDependencies).join(', ')}".`;
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new HandleDependencyTask(identifier, title, dependencies, devDependencies, versionRange, dependentTasks, options));
		}
		return this.instances.get(identifier) as HandleDependencyTask;
	}

	public run(): void {
		const packageJsonPath = path.resolve(process.cwd(), 'package.json');
		if (!fs.existsSync(packageJsonPath)) {
			return;
		}
		const content = fs.readFileSync(packageJsonPath, 'utf8');
		const packageJson = JSON.parse(content) as PackageJsonContent;

		const added = [
			this.addMissing(packageJson, 'dependencies', this.dependencies),
			this.addMissing(packageJson, 'devDependencies', this.devDependencies),
		].includes(true);

		if (added) {
			const indent = /^[ \t]+/m.exec(content)?.[0] ?? '\t';
			fs.writeFileSync(packageJsonPath, `${JSON.stringify(packageJson, null, indent)}\n`);
			MODIFIED_FILES.add(packageJsonPath);
		}
	}

	private addMissing(packageJson: PackageJsonContent, section: 'dependencies' | 'devDependencies', dependencies: Record<string, string>): boolean {
		const missing = Object.entries(dependencies).filter(([name]) => !DEPENDENCY_SECTIONS.some((key) => name in (packageJson[key] ?? {})));
		if (missing.length > 0) {
			packageJson[section] = { ...packageJson[section], ...Object.fromEntries(missing) };
		}
		return missing.length > 0;
	}
}
