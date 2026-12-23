import semver from 'semver';

import { POST_MESSAGES, findIndexHtml, resolveIndexHtmlPath } from '../../../shares/reuse';
import { AbstractTask } from '../../abstract-task';
import { ExecTask } from '../common/ExecTask';
import { HandleDependencyTask } from '../common/HandleDependencyTask';
import { JsonTask } from '../common/JsonTask';
import { MergeHtmlTask } from '../common/MergeHtmlTask';
import { RemoveTask } from '../common/RemoveTask';

/**
 * Applications up to KoliBri 3 copy the assets of `@public-ui/components` and link the Codicons in their `index.html`.
 * Since KoliBri 4 the components use the KolIcons, which an application loads itself.
 */
const FIRST_MAJOR_WITH_KOLICONS = 4;

export const getAssetTasks = (baseDir: string, currentVersion: string, targetVersion: string): AbstractTask[] => {
	if (semver.major(targetVersion) >= FIRST_MAJOR_WITH_KOLICONS) {
		if (semver.major(currentVersion) < FIRST_MAJOR_WITH_KOLICONS && semver.major(targetVersion) === FIRST_MAJOR_WITH_KOLICONS) {
			POST_MESSAGES.add({
				message: `The components use the "KolIcons" icon font instead of the Codicons. Load it as described in BREAKING_CHANGES.v4.md.`,
				type: 'warn',
			});
		}
		return [];
	}

	const indexHtml = findIndexHtml(baseDir);

	if (!indexHtml) {
		POST_MESSAGES.add({
			message: `We could not find your index.html file. Please integrate the assets manually to your project.`,
			type: 'warn',
		});
		return [];
	}

	const installDeps = HandleDependencyTask.getInstance(
		{},
		{
			'cpy-cli': '5.0.0',
			rimraf: '3.0.2',
		},
		'^1',
	);

	const addScript = JsonTask.getInstance(
		'scripts.prepare',
		{
			scripts: {
				prepare: `cpy "node_modules/@public-ui/components/assets/**/*" "${indexHtml}/assets" --dot`,
			},
		},
		'^1',
		[installDeps],
	);

	const removeTask = RemoveTask.getInstance('public/assets/codicons', '^1', [addScript]);
	const execTask = ExecTask.getInstance(`npx cpy "node_modules/@public-ui/components/assets/**/*" "${indexHtml}/assets" --dot`, '^1', [removeTask]);

	return [
		MergeHtmlTask.getInstance(
			'codicon',
			resolveIndexHtmlPath([indexHtml]),
			'index.html',
			'<link rel="stylesheet" href="assets/codicons/codicon.css" />',
			'^1',
			[execTask],
		),
	];
};
