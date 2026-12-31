/**
 * Pins the path classification of the CI-Pipeline's changed-files job: the ci-only and docs-only
 * decisions must accept exactly their own paths, keep .github/actions out of ci-only and never
 * skip the heavy stages for pull requests from forks. Run with:
 * node scripts/ci-changed-files-check.test.mjs
 */
import assert from 'node:assert/strict';
import { classifyFiles } from './ci-changed-files-check.mjs';
import { isIgnoredByCi } from './ci-ignored-paths.mjs';
import { isCiInfrastructure } from './ci-infrastructure-paths.mjs';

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

console.log('ci-changed-files-check.test: all classification cases passed.');
