import { spawnSync } from 'node:child_process';

type PackageManager = 'bun' | 'npm' | 'pnpm' | 'yarn';

const packageManagers: PackageManager[] = ['bun', 'npm', 'pnpm', 'yarn'];

/**
 * Detects the package manager from the user agent that the running `npm create`/`pnpm create`
 * process passes along, falling back to npm.
 */
export const detectPackageManager = (): PackageManager => {
	const userAgent = process.env.npm_config_user_agent ?? '';
	const prefix = packageManagers.find((manager) => userAgent.startsWith(`${manager}/`));
	return prefix ?? 'npm';
};

/**
 * Runs the install command of the detected package manager inside the generated project.
 */
export const installDependencies = (targetDir: string): void => {
	const manager = detectPackageManager();
	const result = spawnSync(manager, ['install'], { cwd: targetDir, stdio: 'inherit' });
	if (result.status !== 0) {
		throw new Error(`The installation with ${manager} failed. Run "${manager} install" manually inside the project.`);
	}
};
