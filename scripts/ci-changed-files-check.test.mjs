/**
 * Pins the path classification of the CI-Pipeline's changed-files job: the ci-only and docs-only
 * decisions must accept exactly their own paths, keep .github/actions out of ci-only and never
 * skip the heavy stages for pull requests from forks. Run with:
 * node scripts/ci-changed-files-check.test.mjs
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { changedFilesOfPush, classifyFiles } from './ci-changed-files-check.mjs';
import { CI_IGNORED_PATHS, isIgnoredByCi } from './ci-ignored-paths.mjs';
import { CI_INFRASTRUCTURE_PATHS, isCiInfrastructure } from './ci-infrastructure-paths.mjs';

const INFRASTRUCTURE_CASES = [
	['.github/workflows/publish.yml', true],
	['scripts/safe-publish.sh', true],
	['scripts/size-baseline/select-baseline.mjs', true],
	['.github/actions/pnpm-setup/action.yml', false],
	['packages/components/src/component.tsx', false],
	['package.json', false],
];

const IGNORED_CASES = [
	['docs/SIZE_GATE.md', true],
	['README.md', true],
	['packages/components/src/component.tsx', false],
];

for (const [file, expected] of INFRASTRUCTURE_CASES) {
	assert.equal(isCiInfrastructure(file), expected, `ci-only classification of ${file}`);
}

for (const [file, expected] of IGNORED_CASES) {
	assert.equal(isIgnoredByCi(file), expected, `docs-only classification of ${file}`);
}

// The GitHub API reports the changed files as objects, not as paths.
const apiFiles = (...filenames) => filenames.map((filename) => ({ filename, status: 'modified' }));
const INFRASTRUCTURE_ONLY = apiFiles('.github/workflows/publish.yml', 'scripts/safe-publish.sh');
const DOCS_ONLY = apiFiles('README.md', 'docs/SIZE_GATE.md');
const MIXED = apiFiles('packages/components/src/component.tsx', '.github/workflows/publish.yml');

assert.deepEqual(classifyFiles(INFRASTRUCTURE_ONLY, true), { docsOnly: false, ciOnly: true });
assert.deepEqual(classifyFiles(INFRASTRUCTURE_ONLY, false), { docsOnly: false, ciOnly: false }, 'forks must run the full pipeline');
assert.deepEqual(classifyFiles(DOCS_ONLY, true), { docsOnly: true, ciOnly: false });
assert.deepEqual(classifyFiles(DOCS_ONLY, false), { docsOnly: false, ciOnly: false }, 'forks must run the full pipeline');
assert.deepEqual(classifyFiles(MIXED, true), { docsOnly: false, ciOnly: false }, 'source changes must run the heavy stages');
assert.deepEqual(classifyFiles([...INFRASTRUCTURE_ONLY, ...DOCS_ONLY], true), { docsOnly: false, ciOnly: true }, 'docs next to infrastructure stay ci-only');
const MOVED = [{ filename: 'docs/component.md', previous_filename: 'packages/components/src/component.tsx', status: 'renamed' }];
assert.deepEqual(classifyFiles(MOVED, true), { docsOnly: false, ciOnly: false }, 'moving a source file into the docs must run the heavy stages');
assert.deepEqual(classifyFiles([], true), { docsOnly: false, ciOnly: false }, 'an empty change list must run the heavy stages');

// A push is compared with the last successful run, so a ci-only push right after a source change, whose
// run it cancels, still runs the heavy stages.
const pushApi = ({ runs = [{ head_sha: 'green' }], status = 'ahead', files }) => ({
	get: async (path) => {
		if (path.includes('/actions/workflows/ci.yml/runs?branch=release%2F4&event=push&status=success')) return { workflow_runs: runs };
		assert.equal(path, 'repos/o/r/compare/green...head');
		return { status, files };
	},
});
const classifyPush = async (answers) =>
	classifyFiles(await changedFilesOfPush({ api: pushApi(answers), repository: 'o/r', branch: 'release/4', head: 'head' }), true);
const FULL = { docsOnly: false, ciOnly: false };
assert.deepEqual(await classifyPush({ files: INFRASTRUCTURE_ONLY }), { docsOnly: false, ciOnly: true });
assert.deepEqual(await classifyPush({ files: MIXED }), FULL, 'source changes since the last successful run must run the heavy stages');
assert.deepEqual(await classifyPush({ runs: [], files: INFRASTRUCTURE_ONLY }), FULL, 'no successful run yet');
assert.deepEqual(await classifyPush({ status: 'diverged', files: INFRASTRUCTURE_ONLY }), FULL, 'rewritten history');
assert.deepEqual(await classifyPush({ files: Array(300).fill(INFRASTRUCTURE_ONLY[0]) }), FULL, 'possibly truncated file list');

// The push workflows whose result cannot depend on docs and infrastructure mirror both lists.
for (const workflow of ['size-baseline', 'visual-baseline', 'test-deploy']) {
	const source = readFileSync(new URL(`../.github/workflows/${workflow}.yml`, import.meta.url), 'utf8');
	const excluded = [...source.matchAll(/^ +- '!(.+)'$/gm)].map((match) => match[1]);
	assert.deepEqual(excluded, [...CI_IGNORED_PATHS, ...CI_INFRASTRUCTURE_PATHS], `paths of ${workflow}.yml`);
}

console.log('ci-changed-files-check.test: all classification cases passed.');
