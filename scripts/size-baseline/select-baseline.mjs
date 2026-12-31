/**
 * Picks the size-baseline artifact that a pull-request run compares its artifact sizes against.
 *
 * The checked-out commit of a pull_request run is the merge of the pull request into its base
 * branch (`refs/pull/<n>/merge`), so the right baseline is the artifact of that tip – the first
 * parent of HEAD, computed by the "Size Baseline" workflow. When the base commit has no artifact
 * yet (its run is still going), the script waits for it; when it never will (docs-only or ci-only push,
 * expired, failed), it does the same for the nearest ancestor, then falls back to the newest artifact of
 * the base branch, and finally to "none" (the pull request reports its sizes without comparison).
 *
 *   node scripts/size-baseline/select-baseline.mjs
 *
 * Outputs (for the following download-artifact step): artifact_id, run_id, sha, distance, fallback.
 */
import * as fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { createApi, repositoryFromEnv, setOutputs } from '../visual-review/github-api.mjs';
import { baseCommit, waitForBaseline } from '../visual-review/select-baseline.mjs';

const ARTIFACT_NAME = 'size-baseline';
const BASELINE_WORKFLOW = 'size-baseline.yml';

export async function selectSizeBaseline({ api, repository, base, branch, repositoryId, waitMinutes = 10, log = console.log }) {
	const choice = await waitForBaseline({
		api,
		repository,
		name: ARTIFACT_NAME,
		workflow: BASELINE_WORKFLOW,
		base,
		branch,
		repositoryId,
		waitMinutes,
		log,
	});

	return {
		base,
		artifactId: choice.artifact?.id ?? null,
		runId: choice.artifact?.workflow_run?.id ?? null,
		sha: choice.sha,
		distance: choice.distance,
		fallback: choice.fallback,
	};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	try {
		const event = process.env.GITHUB_EVENT_PATH ? JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')) : {};
		const selection = await selectSizeBaseline({
			api: createApi(),
			repository: repositoryFromEnv(),
			base: baseCommit(),
			branch: process.env.GITHUB_BASE_REF || process.env.GITHUB_REF_NAME,
			repositoryId: event.repository?.id,
			waitMinutes: Number(process.env.SIZE_BASELINE_WAIT_MINUTES ?? 10),
		});
		const summary = selection.artifactId
			? `artifact ${selection.artifactId} of ${selection.sha.slice(0, 10)} (${selection.fallback ?? `distance ${selection.distance}`})`
			: 'no baseline artifact – the sizes are reported without comparison';
		console.log(`base ${selection.base.slice(0, 10)} → ${summary}`);
		setOutputs({ artifact_id: selection.artifactId, run_id: selection.runId, sha: selection.sha, distance: selection.distance, fallback: selection.fallback });
	} catch (error) {
		console.error(`::error::${error.message}`);
		process.exit(1);
	}
}
