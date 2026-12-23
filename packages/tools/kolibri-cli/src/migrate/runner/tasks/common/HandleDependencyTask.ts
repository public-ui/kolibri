import { hasDependency, PackageJsonContent, readProjectPackageJson, writeProjectPackageJson } from '../../../shares/package-json';
import { AbstractTask, TaskOptions } from '../../abstract-task';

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
		const packageJson = readProjectPackageJson();
		if (!packageJson) {
			return;
		}
		const added = [
			this.addMissing(packageJson, 'dependencies', this.dependencies),
			this.addMissing(packageJson, 'devDependencies', this.devDependencies),
		].includes(true);

		if (added) {
			writeProjectPackageJson(packageJson);
		}
	}

	private addMissing(packageJson: PackageJsonContent, section: 'dependencies' | 'devDependencies', dependencies: Record<string, string>): boolean {
		const missing = Object.entries(dependencies).filter(([name]) => !hasDependency(packageJson, name));
		if (missing.length > 0) {
			packageJson[section] = { ...packageJson[section], ...Object.fromEntries(missing) };
		}
		return missing.length > 0;
	}
}
