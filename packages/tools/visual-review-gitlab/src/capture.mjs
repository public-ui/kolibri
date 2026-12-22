import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';

import { RESULTS_FILE } from './config.mjs';

// eslint-disable-next-line no-control-regex -- the escape character is what the pattern removes
const ANSI_SEQUENCE = /\u001b\[[0-9;]*m/g;

function firstLine(error) {
	return String(error?.message ?? error ?? 'unknown error')
		.replace(ANSI_SEQUENCE, '')
		.split('\n')[0]
		.trim()
		.slice(0, 500);
}

/** The failed tests of a Playwright JSON report, in the shape of `errors` in report.json. */
export function failedTests(results) {
	const errors = (results.errors ?? []).map((error) => ({ test: '', route: '', message: firstLine(error) }));
	const visit = (suite) => {
		for (const spec of suite.specs ?? []) {
			for (const test of spec.tests ?? []) {
				if (test.status !== 'unexpected') continue;
				const last = test.results?.at(-1);
				const project = test.projectName ? `[${test.projectName}] ` : '';
				errors.push({
					test: `${project}${spec.title}`,
					route: `${spec.file ?? suite.file ?? ''} › ${spec.title}`,
					message: firstLine(last?.error ?? last?.errors?.[0] ?? last?.status),
				});
			}
		}
		for (const child of suite.suites ?? []) visit(child);
	};
	for (const suite of results.suites ?? []) visit(suite);
	return errors;
}

/**
 * Takes all screenshots of the project in `cwd` from scratch.
 *
 * The folder is emptied first and the tests run with `--update-snapshots=all`, so it holds exactly
 * what the checked-out code renders. Comparing is the task of compare.mjs.
 *
 * @returns the tests that failed. A run that leaves no result file behind throws.
 */
export function capture(config, cwd = process.cwd(), env = process.env) {
	const results = path.join(cwd, RESULTS_FILE);
	fs.rmSync(path.join(cwd, config.snapshotDir), { recursive: true, force: true });
	fs.rmSync(results, { force: true });
	const run = spawnSync(config.testCommand, {
		cwd,
		shell: true,
		stdio: 'inherit',
		env: { ...env, PLAYWRIGHT_JSON_OUTPUT_FILE: results, PLAYWRIGHT_JSON_OUTPUT_NAME: results },
	});
	if (run.error) throw run.error;
	const errors = readFailures(cwd);
	if (run.status !== 0 && errors.length === 0) throw new Error(`"${config.testCommand}" ended with exit code ${run.status}`);
	return errors;
}

/** The failed tests of the last capture run in `cwd`. */
export function readFailures(cwd = process.cwd()) {
	const results = path.join(cwd, RESULTS_FILE);
	if (!fs.existsSync(results)) throw new Error(`The test run wrote no ${RESULTS_FILE} – VISUAL_TEST_COMMAND needs the Playwright reporter "json"`);
	return failedTests(JSON.parse(fs.readFileSync(results, 'utf8')));
}
