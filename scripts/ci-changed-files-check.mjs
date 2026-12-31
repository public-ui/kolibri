/**
 * Classification of the CI-Pipeline's changed-files job. Reports whether the pull request touches
 * only docs and metadata (docs-only, see ci-ignored-paths.mjs) or only pipeline infrastructure,
 * with or without docs (ci-only, see ci-infrastructure-paths.mjs); in both cases the heavy stages of
 * the pipeline are gated per step instead of per job, so the jobs keep running with their full names
 * and their required check contexts keep reporting. On events without a pull request (push,
 * workflow_dispatch) both flags are false: push runs of docs-only branches never start the
 * pipeline anyway, and manual runs ask for the full pipeline.
 *
 * Both flags also stay false for pull requests from forks. The classification scripts live in the
 * paths they classify, so a fork pull request could loosen them for its own run; only
 * same-repository pull requests are allowed to skip the heavy stages, forks always run the full
 * pipeline.
 */
import * as fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { isIgnoredByCi } from './ci-ignored-paths.mjs';
import { isCiInfrastructure } from './ci-infrastructure-paths.mjs';
import { createApi, repositoryFromEnv, setOutputs } from './visual-review/github-api.mjs';

/**
 * `files` are the entries of the GitHub API (`GET /pulls/{number}/files`). A renamed file counts with
 * both paths, so moving a source file into the docs is no docs-only change. Docs next to pipeline
 * infrastructure stay ci-only.
 */
export function classifyFiles(files, trusted) {
	const paths = files.flatMap((file) => [file.filename, file.previous_filename].filter(Boolean));
	const every = (matches) => paths.length > 0 && paths.every((path) => matches(path));
	const docsOnly = trusted && every(isIgnoredByCi);
	return {
		docsOnly,
		ciOnly: trusted && !docsOnly && every((path) => isIgnoredByCi(path) || isCiInfrastructure(path)),
	};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	try {
		const event = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
		let classification = { docsOnly: false, ciOnly: false };
		if (process.env.GITHUB_EVENT_NAME === 'pull_request') {
			const api = createApi();
			const files = await api.paginate(`repos/${repositoryFromEnv()}/pulls/${event.pull_request.number}/files`);
			const trusted = event.pull_request.head.repo.full_name === process.env.GITHUB_REPOSITORY;
			classification = classifyFiles(files, trusted);
		}
		setOutputs({
			'docs-only': String(classification.docsOnly),
			'ci-only': String(classification.ciOnly),
		});
	} catch (error) {
		console.error(`::error::${error.message}`);
		process.exit(1);
	}
}
