#!/usr/bin/env node
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

import { pruneBaselines, pushBaseline, resolveBaseline } from './baseline.mjs';
import { capture, readFailures } from './capture.mjs';
import { compareFolders } from './compare.mjs';
import { readConfig, REPORT_FILE, required } from './config.mjs';
import { evaluate, parseReviewers } from './gate.mjs';
import { mergeBase, readFromBranch } from './git.mjs';
import { createGitLab } from './gitlab.mjs';
import { writePage } from './page.mjs';

const MAX_LISTED = 50;

const commands = {
	/** Takes the screenshots of the checked-out code. Failed tests are listed; `compare` reports them. */
	capture(config) {
		const errors = capture(config);
		for (const error of errors) console.error(`Failed: ${error.route} – ${error.message}`);
	},

	async 'baseline-push'(config) {
		const errors = readFailures();
		if (errors.length > 0) throw new Error(`${errors.length} test(s) failed – an incomplete baseline is not published`);
		await pushBaseline({
			gitlab: createGitLab({ projectId: required('CI_PROJECT_ID') }),
			sha: required('CI_COMMIT_SHA'),
			snapshotDir: config.snapshotDir,
		});
	},

	async 'baseline-prune'(config) {
		await pruneBaselines({ gitlab: createGitLab({ projectId: required('CI_PROJECT_ID') }), keepDays: config.keepDays });
	},

	async compare(config) {
		const targetBranch = required('CI_MERGE_REQUEST_TARGET_BRANCH_NAME');
		const errors = readFailures();
		const base = mergeBase(targetBranch);
		const { dir, fallback } = await resolveBaseline({
			gitlab: createGitLab({ projectId: required('CI_MERGE_REQUEST_PROJECT_ID') }),
			sha: base,
			config,
		});
		const report = compareFolders({
			baselineDir: dir,
			actualDir: config.snapshotDir,
			outDir: config.outDir,
			packageName: config.packageName,
			threshold: config.threshold,
			maxDiffPixels: config.maxDiffPixels,
			errors,
			context: {
				pr: Number(required('CI_MERGE_REQUEST_IID')),
				head: process.env.CI_MERGE_REQUEST_SOURCE_BRANCH_SHA || required('CI_COMMIT_SHA'),
				repository: required('CI_MERGE_REQUEST_PROJECT_PATH'),
				runId: Number(process.env.CI_PIPELINE_ID) || null,
				baseline: { sha: base, ref: targetBranch, image: config.image, playwright: null, fallback, distance: 0, imageMismatch: false, consistent: true },
			},
		});
		const jobUrl = required('CI_JOB_URL');
		writePage(
			config.outDir,
			{
				report,
				pageUrl: `${jobUrl}/artifacts/browse/${config.outDir.split(path.sep).join('/')}`,
				requestUrl: `${required('CI_MERGE_REQUEST_PROJECT_URL')}/-/merge_requests/${report.pr}`,
			},
			fileURLToPath(new URL('page.html', import.meta.url)),
		);
		const { summary } = report;
		console.log(
			`${summary.changed} changed, ${summary.added} added, ${summary.removed} removed, ${summary.error} error, ${summary.unchanged} unchanged\n` +
				`Review page: download ${jobUrl}/artifacts/download, unpack it and open ${config.outDir}/index.html`,
		);
	},

	async gate(config) {
		const report = JSON.parse(fs.readFileSync(path.join(config.outDir, REPORT_FILE), 'utf8'));
		const { changed, added, removed } = report.summary;
		let notes = [];
		let reviewers = new Set();
		if (changed + added + removed > 0) {
			const targetBranch = required('CI_MERGE_REQUEST_TARGET_BRANCH_NAME');
			reviewers = parseReviewers(readFromBranch(targetBranch, config.reviewersFile) ?? '');
			if (reviewers.size === 0) throw new Error(`${config.reviewersFile} on "${targetBranch}" names no reviewers – nobody can approve the changes`);
			notes = await createGitLab({ projectId: required('CI_MERGE_REQUEST_PROJECT_ID') }).listNotes(required('CI_MERGE_REQUEST_IID'));
		}
		const { state, description, ignored, pending } = evaluate(report, notes, reviewers);
		console.log(`Visual Review – ${state}: ${description}`);
		for (const error of report.packages.flatMap((pkg) => pkg.errors)) console.log(`  failed: ${error.route} – ${error.message}`);
		for (const line of pending.slice(0, MAX_LISTED)) console.log(`  ${line}`);
		if (pending.length > MAX_LISTED) console.log(`  … ${pending.length - MAX_LISTED} more`);
		if (ignored.length > 0) console.log(`Ignored, not listed in ${config.reviewersFile}: ${ignored.join(', ')}`);
		if (state !== 'success') {
			if (pending.length > 0) console.log('Post the comment of the review page on the merge request, then retry this job.');
			process.exitCode = 1;
		}
	},
};

const command = process.argv[2];
if (!Object.hasOwn(commands, command ?? '')) {
	console.error(`Usage: visual-review-gitlab <${Object.keys(commands).join('|')}>`);
	process.exit(2);
}
try {
	await commands[command](readConfig());
} catch (error) {
	console.error(`visual-review-gitlab ${command}: ${error.message}`);
	process.exit(1);
}
