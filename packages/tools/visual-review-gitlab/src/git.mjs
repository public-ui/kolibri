import { execFileSync } from 'node:child_process';

function git(args, cwd = process.cwd()) {
	return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

/** Fetches the target branch and returns the commit the checked-out code is based on. */
export function mergeBase(targetBranch) {
	fetchBranch(targetBranch);
	try {
		return git(['merge-base', 'HEAD', `refs/remotes/origin/${targetBranch}`]).trim();
	} catch {
		throw new Error(`No common commit with "${targetBranch}" – the job needs the full history (GIT_DEPTH: 0)`);
	}
}

function fetchBranch(branch) {
	git(['fetch', '--quiet', 'origin', `+refs/heads/${branch}:refs/remotes/origin/${branch}`]);
}

/** The content of a file at the tip of a remote branch, or `null` when the branch does not contain it. */
export function readFromBranch(branch, file) {
	fetchBranch(branch);
	const ref = `refs/remotes/origin/${branch}`;
	if (!git(['ls-tree', '--name-only', '--full-tree', ref, '--', file]).trim()) return null;
	return git(['show', `${ref}:${file}`]);
}

/** Runs `callback` with the folder of a temporary checkout of `sha`. */
export function withCheckout(sha, dir, callback) {
	git(['worktree', 'add', '--detach', '--force', dir, sha]);
	try {
		return callback(dir);
	} finally {
		git(['worktree', 'remove', '--force', dir]);
	}
}
