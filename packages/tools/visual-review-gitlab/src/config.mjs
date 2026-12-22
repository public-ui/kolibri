import * as path from 'node:path';

/** Playwright's JSON report of the capture run, relative to the project folder. */
export const RESULTS_FILE = '.visual-results.json';
export const REPORT_FILE = 'report.json';

const PACKAGE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function number(env, name, fallback) {
	const value = env[name] ? Number(env[name]) : fallback;
	if (!Number.isFinite(value) || value < 0) throw new Error(`${name} must be a non-negative number (received "${env[name]}")`);
	return value;
}

/** A folder below the project folder; the capture run empties it. */
function folder(env, name, fallback) {
	const value = path.normalize(env[name] || fallback);
	if (path.isAbsolute(value) || value === '.' || value.split(path.sep)[0] === '..') {
		throw new Error(`${name} must be a folder below the project folder (received "${env[name]}")`);
	}
	return value;
}

/** The settings of the CI template, read from `VISUAL_*` variables. */
export function readConfig(env = process.env) {
	const packageName = env.VISUAL_PACKAGE || 'snapshots';
	if (!PACKAGE.test(packageName)) throw new Error(`VISUAL_PACKAGE must be kebab-case (received "${packageName}")`);
	return {
		image: env.VISUAL_IMAGE || null,
		keepDays: number(env, 'VISUAL_KEEP_DAYS', 90),
		maxDiffPixels: number(env, 'VISUAL_MAX_DIFF_PIXELS', 0),
		outDir: folder(env, 'VISUAL_REPORT_DIR', 'visual-review'),
		packageName,
		prepare: env.VISUAL_PREPARE || 'npm ci',
		reviewersFile: env.VISUAL_REVIEWERS_FILE || '.gitlab/visual-reviewers',
		snapshotDir: folder(env, 'VISUAL_SNAPSHOT_DIR', '.visual-snapshots'),
		testCommand: env.VISUAL_TEST_COMMAND || 'npx playwright test --update-snapshots=all --reporter=line,json',
		threshold: number(env, 'VISUAL_THRESHOLD', 0.2),
	};
}

/** A predefined GitLab variable the command cannot work without. */
export function required(name, env = process.env) {
	if (!env[name]) throw new Error(`${name} is not set – run this command in a GitLab CI job of the matching pipeline type`);
	return env[name];
}
