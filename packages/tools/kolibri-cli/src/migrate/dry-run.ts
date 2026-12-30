import fs from 'fs';
import child_process from 'node:child_process';
import os from 'os';
import path from 'path';

import { getGitIgnoredPaths, IGNORED_DIRECTORIES, logAndCreateError, setDryRun } from './shares/reuse';

/**
 * Copies the files of the project without the ones Git ignores, as the migration leaves them out as well. Linked files
 * become files of their own and linked folders are left out, so nothing in the copy leads back to the project.
 */
function copyProject(source: string, target: string, ignored = getGitIgnoredPaths(source)): void {
	fs.mkdirSync(target, { recursive: true });
	fs.readdirSync(source, { withFileTypes: true }).forEach((entry) => {
		const from = path.join(source, entry.name);
		const to = path.join(target, entry.name);
		if (IGNORED_DIRECTORIES.includes(entry.name) || ignored.has(from)) {
			return;
		}
		if (entry.isDirectory()) {
			copyProject(from, to, ignored);
		} else if (fs.statSync(from, { throwIfNoEntry: false })?.isFile()) {
			fs.copyFileSync(from, to);
		}
	});
}

/**
 * Runs the migration on a copy of the project in the temporary folder of the system.
 * @param migrate receives a function that returns the changes as a diff, to be called when the migration is done, and the folder of the project
 */
export async function runOnCopy(baseDir: string, migrate: (getDiff: () => string, project: string) => Promise<void>): Promise<void> {
	const project = process.cwd();
	if (path.relative(project, path.resolve(baseDir)).split(path.sep)[0] === '..' || path.isAbsolute(baseDir)) {
		throw logAndCreateError('The dry run needs a relative source folder within the current directory.');
	}

	const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'kolibri-dry-run-')));
	const copy = path.join(root, 'project');
	const modules = path.join(copy, 'node_modules');
	// Variables such as GIT_DIR, which Git sets in hooks, would lead to the repository of the project.
	const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_')));
	const git = (...args: string[]): string =>
		child_process.execFileSync(
			'git',
			['-c', 'core.autocrlf=false', '-c', 'core.safecrlf=false', `--git-dir=${path.join(root, 'git')}`, `--work-tree=${copy}`, ...args],
			{ cwd: copy, encoding: 'utf8', env, maxBuffer: Infinity, stdio: ['ignore', 'pipe', 'pipe'] },
		);

	// Removes the link itself, so a deletion of the copy cannot reach the packages of the project.
	const removeModules = () => fs.rmSync(modules, { force: true });

	try {
		copyProject(project, copy);
		git('init', '--quiet');
		git('add', '--all', '--force');
		if (fs.existsSync(path.join(project, 'node_modules'))) {
			fs.symlinkSync(path.join(project, 'node_modules'), modules, 'junction');
		}
		process.chdir(copy);
		setDryRun(true);
		await migrate(() => {
			removeModules();
			git('add', '--all', '--intent-to-add');
			return git('diff', '--no-ext-diff', `--color=${process.stdout.isTTY ? 'always' : 'never'}`);
		}, project);
	} finally {
		setDryRun(false);
		process.chdir(project);
		removeModules();
		fs.rmSync(root, { force: true, recursive: true });
	}
}
