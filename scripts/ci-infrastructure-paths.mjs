/**
 * Files whose changes only affect how the CI-Pipeline runs, never its results: workflow definitions
 * and repository scripts. The CI-Pipeline skips its heavy stages for pull requests that touch only
 * these paths (see the changed-files job in .github/workflows/ci.yml) and validates them with
 * scripts/ci-infra-check.mjs instead, so a broken workflow or script still fails the pull request.
 * Changes under .github/actions are deliberately excluded: they configure the pipeline environment
 * itself (checkout, install, caching) and must run the full pipeline.
 */
import { globToRegExp } from './ci-ignored-paths.mjs';

export const CI_INFRASTRUCTURE_PATHS = ['.github/workflows/**', 'scripts/**'];

const INFRASTRUCTURE = CI_INFRASTRUCTURE_PATHS.map(globToRegExp);

export function isCiInfrastructure(file) {
	return INFRASTRUCTURE.some((pattern) => pattern.test(file));
}
