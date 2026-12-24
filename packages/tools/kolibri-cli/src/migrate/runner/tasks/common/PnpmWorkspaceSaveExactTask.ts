import fs from 'fs';
import child_process from 'node:child_process';
import path from 'path';
import semver from 'semver';

import { AbstractTask } from '../../abstract-task';

const WORKSPACE_FILE = 'pnpm-workspace.yaml';

/**
 * Sets `saveExact: true` in the `pnpm-workspace.yaml` of a pnpm project, because pnpm reads the setting from this file
 * and, since version 11, no longer from the `.npmrc`. A value of the project stays. A missing file is only created from
 * pnpm 10 on, because pnpm 9 rejects a `pnpm-workspace.yaml` without `packages`.
 */
export class PnpmWorkspaceSaveExactTask extends AbstractTask {
	private constructor(identifier: string, versionRange: string) {
		super(identifier, `Set "saveExact: true" in the ${WORKSPACE_FILE} of pnpm projects`, [], versionRange);
	}

	public static getInstance(versionRange: string): PnpmWorkspaceSaveExactTask {
		const identifier = 'pnpm-workspace-save-exact';
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new PnpmWorkspaceSaveExactTask(identifier, versionRange));
		}
		return this.instances.get(identifier) as PnpmWorkspaceSaveExactTask;
	}

	public run(): void {
		const root = this.findPnpmRoot(process.cwd());
		if (!root) {
			return;
		}
		const file = path.join(root, WORKSPACE_FILE);
		if (fs.existsSync(file)) {
			const content = fs.readFileSync(file, 'utf8');
			if (!/^saveExact\s*:/m.test(content)) {
				fs.writeFileSync(file, `${content}${content === '' || content.endsWith('\n') ? '' : '\n'}saveExact: true\n`);
			}
		} else if ((this.getPnpmMajor(root) ?? 0) >= 10) {
			fs.writeFileSync(file, 'saveExact: true\n');
		}
	}

	/** Folder of the `pnpm-lock.yaml`, which is the root of the pnpm workspace, or nothing for other package managers. */
	private findPnpmRoot(dir: string): string | undefined {
		for (let current = dir; ; current = path.dirname(current)) {
			if (fs.existsSync(path.join(current, 'pnpm-lock.yaml'))) {
				return current;
			}
			if (['package-lock.json', 'yarn.lock'].some((lockfile) => fs.existsSync(path.join(current, lockfile))) || path.dirname(current) === current) {
				return undefined;
			}
		}
	}

	private getPnpmMajor(cwd: string): number | undefined {
		try {
			const version = child_process.execSync('pnpm --version', { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
			return semver.valid(version) ? semver.major(version) : undefined;
		} catch {
			return undefined;
		}
	}
}
