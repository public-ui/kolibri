import { required } from './config.mjs';

export const BASELINE_PACKAGE = 'visual-baseline';
const BASELINE_FILE = 'baseline.tar.gz';

/**
 * The GitLab REST calls of the CI jobs, authenticated with the job token.
 *
 * @param projectId the project that owns the baselines and the merge request
 */
export function createGitLab({ apiUrl = required('CI_API_V4_URL'), token = required('CI_JOB_TOKEN'), projectId } = {}) {
	const project = `${apiUrl}/projects/${encodeURIComponent(projectId)}`;

	async function request(url, options = {}) {
		const response = await fetch(url, { ...options, headers: { 'JOB-TOKEN': token }, redirect: 'manual' });
		const location = response.headers.get('location');
		// Downloads may redirect to the object storage, which must not receive the job token.
		return response.status >= 300 && response.status < 400 && location ? fetch(new URL(location, url)) : response;
	}

	async function expectOk(response, action) {
		if (response.ok) return response;
		throw new Error(`${action}: ${response.status} ${response.statusText} ${(await response.text()).slice(0, 300)}`.trim());
	}

	async function list(path, action) {
		const entries = [];
		for (let page = 1; ; page += 1) {
			const response = await expectOk(await request(`${project}/${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`), action);
			const batch = await response.json();
			entries.push(...batch);
			if (batch.length < 100) return entries;
		}
	}

	const baselineUrl = (sha) => `${project}/packages/generic/${BASELINE_PACKAGE}/${sha}/${BASELINE_FILE}`;

	return {
		/** The packed baseline of a commit, or `null` when there is none. */
		async downloadBaseline(sha) {
			const response = await request(baselineUrl(sha));
			if (response.status === 404) return null;
			await expectOk(response, 'Downloading the baseline');
			return Buffer.from(await response.arrayBuffer());
		},
		async uploadBaseline(sha, data) {
			await expectOk(await request(baselineUrl(sha), { method: 'PUT', body: data }), 'Uploading the baseline');
		},
		async listBaselines() {
			const packages = await list(`packages?package_type=generic&package_name=${BASELINE_PACKAGE}`, 'Listing the baselines');
			// The API filter is a fuzzy search.
			return packages.filter((entry) => entry.name === BASELINE_PACKAGE);
		},
		async deletePackage(id) {
			await expectOk(await request(`${project}/packages/${id}`, { method: 'DELETE' }), `Deleting package ${id}`);
		},
		async listNotes(iid) {
			return list(`merge_requests/${iid}/notes?sort=asc&order_by=created_at`, 'Reading the comments of the merge request');
		},
	};
}
