/**
 * Validates the CI infrastructure of the repository: every workflow file must parse as YAML, every
 * shell script must pass `bash -n` and every JavaScript module must pass `node --check`. The
 * CI-Pipeline runs it instead of the heavy stages when a pull request changes only pipeline
 * infrastructure (see ci-infrastructure-paths.mjs): builds, tests and screenshots cannot be
 * affected by such a pull request, but a broken workflow or script would take down the next full
 * run. Checks syntax only; semantic errors (wrong step references, invalid expressions) are
 * reported by the next real run of the changed workflow.
 */
import { load } from 'js-yaml';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const WORKFLOW_DIR = '.github/workflows';
const SCRIPT_DIR = 'scripts';

let failures = 0;

function report(file, error) {
	failures++;
	console.error(`::error file=${file}::${String(error.message).split('\n')[0]}`);
}

for (const entry of readdirSync(WORKFLOW_DIR)) {
	if (!entry.endsWith('.yml') && !entry.endsWith('.yaml')) {
		continue;
	}
	const file = join(WORKFLOW_DIR, entry);
	try {
		load(readFileSync(file, 'utf8'));
	} catch (error) {
		report(file, error);
	}
}

for (const entry of readdirSync(SCRIPT_DIR, { recursive: true })) {
	const file = join(SCRIPT_DIR, entry);
	if (entry.endsWith('.sh')) {
		try {
			execFileSync('bash', ['-n', file]);
		} catch (error) {
			report(file, error.stderr || error);
		}
	} else if (entry.endsWith('.mjs') || entry.endsWith('.js')) {
		try {
			execFileSync(process.execPath, ['--check', file]);
		} catch (error) {
			report(file, error.stderr || error);
		}
	}
}

if (failures > 0) {
	console.error(`ci-infra-check: ${failures} file(s) failed.`);
	process.exit(1);
}
console.log('ci-infra-check: all workflows, shell scripts and JavaScript modules are valid.');
