import { execFileSync, spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';

import { capture } from './capture.mjs';
import { listScreenshots } from './compare.mjs';
import { withCheckout } from './git.mjs';

const DAY = 24 * 60 * 60 * 1000;

export function temporaryDir() {
	return fs.mkdtempSync(path.join(os.tmpdir(), 'visual-review-'));
}

export function pack(dir) {
	const archive = path.join(temporaryDir(), 'baseline.tar.gz');
	execFileSync('tar', ['-czf', archive, '-C', dir, '.']);
	return fs.readFileSync(archive);
}

export function unpack(data, dir) {
	const archive = path.join(temporaryDir(), 'baseline.tar.gz');
	fs.writeFileSync(archive, data);
	fs.mkdirSync(dir, { recursive: true });
	execFileSync('tar', ['-xzf', archive, '-C', dir]);
}

/** Publishes the captured screenshots as the baseline of `sha`; an existing baseline stays as it is. */
export async function pushBaseline({ gitlab, sha, snapshotDir, log = console.log }) {
	const count = listScreenshots(snapshotDir).length;
	if (count === 0) throw new Error(`No screenshots in ${snapshotDir} – does snapshotPathTemplate of the Playwright configuration point there?`);
	if (await gitlab.downloadBaseline(sha)) {
		log(`Baseline of ${sha.slice(0, 10)} exists already.`);
		return;
	}
	await gitlab.uploadBaseline(sha, pack(snapshotDir));
	log(`Baseline of ${sha.slice(0, 10)} published: ${count} screenshots.`);
}

/**
 * Provides the screenshots of the base commit: from the package registry, else by capturing the base
 * commit in this job. A base commit that cannot be captured – typically the one before the screenshot
 * tests existed – yields an empty baseline, so every screenshot counts as added.
 *
 * @returns `{ dir, fallback }` – `fallback` is `null` for a published baseline
 */
export async function resolveBaseline({ gitlab, sha, config, captureAt = captureCommit, log = console.log }) {
	const dir = path.join(temporaryDir(), 'baseline');
	try {
		const data = await gitlab.downloadBaseline(sha);
		if (data) {
			unpack(data, dir);
			log(`Baseline of ${sha.slice(0, 10)} loaded from the package registry.`);
			return { dir, fallback: null };
		}
		log(`No published baseline for ${sha.slice(0, 10)} – capturing the commit in this job.`);
	} catch (error) {
		log(`${error.message} – capturing ${sha.slice(0, 10)} in this job.`);
		fs.rmSync(dir, { recursive: true, force: true });
	}
	try {
		captureAt(sha, dir, config);
		return { dir, fallback: 'captured in the job of the merge request' };
	} catch (error) {
		log(`The base commit could not be captured (${error.message}) – every screenshot counts as added.`);
		fs.rmSync(dir, { recursive: true, force: true });
		return { dir, fallback: 'none, the base commit could not be captured' };
	}
}

function captureCommit(sha, dir, config) {
	withCheckout(sha, path.join(temporaryDir(), 'checkout'), (checkout) => {
		const prepare = spawnSync(config.prepare, { cwd: checkout, shell: true, stdio: 'inherit' });
		if (prepare.status !== 0) throw new Error(`"${config.prepare}" ended with exit code ${prepare.status}`);
		const errors = capture(config, checkout);
		if (errors.length > 0) throw new Error(`${errors.length} test(s) failed, first: ${errors[0].message}`);
		const screenshots = path.join(checkout, config.snapshotDir);
		if (listScreenshots(screenshots).length === 0) throw new Error('it takes no screenshots');
		fs.cpSync(screenshots, dir, { recursive: true });
	});
}

/** Deletes baselines older than `keepDays`. A merge request based on such a commit captures it again. */
export async function pruneBaselines({ gitlab, keepDays, now = Date.now(), log = console.log }) {
	const outdated = (await gitlab.listBaselines()).filter((entry) => now - Date.parse(entry.created_at) > keepDays * DAY);
	for (const entry of outdated) await gitlab.deletePackage(entry.id);
	log(`${outdated.length} baseline(s) older than ${keepDays} days deleted.`);
}
