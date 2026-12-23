import semver from 'semver';

import { FileExtension, MARKUP_EXTENSIONS } from '../types';
import { removedComponentTasks } from './runner/tasks/common/removed-components';
import { readComponentApi } from './shares/component-api';
import { getBreakingChangesUrl, getComponentUrl } from './shares/docs';
import { findKoliBriElements } from './shares/elements';
import { filterFilesByExt, POST_MESSAGES, PostMessage } from './shares/reuse';
import { findMatches, SCRIPT_FILE_EXTENSIONS } from './shares/script';

export const REPORT_FILE = 'kolibri-migration.md';

type Finding = { docs: string; position: string; reason: string };
type Section = { findings: Finding[]; title: string };

type ReportOptions = { baseDir: string; currentVersion: string; targetVersion: string };

/** Compares files by name and lines by number, e.g. `a.tsx:9` before `a.tsx:10`. */
const comparePositions = (a: Finding, b: Finding): number => a.position.localeCompare(b.position, 'en', { numeric: true });

function getMarkedCode(baseDir: string, docs: string): Finding[] {
	const extensions = Array.from(new Set<FileExtension>([...MARKUP_EXTENSIONS, ...SCRIPT_FILE_EXTENSIONS]));
	return filterFilesByExt(baseDir, extensions).flatMap((file) =>
		findMatches(file, /data-removed-[\w-]+/g).map(({ match, position }) => ({
			docs,
			position,
			reason: `\`${match}\` marks code the target version does not support. Replace or delete it.`,
		})),
	);
}

/** Checks the components in the code against the API of the target version. */
function getApiSections(baseDir: string, components: Map<string, Map<string, boolean>>, docs: string): Section[] {
	const unknownComponents: Finding[] = [];
	const unknownProperties: Finding[] = [];
	const missingProperties: Finding[] = [];
	// The tasks list these components together with their replacement.
	const reportedTags = removedComponentTasks.filter((task) => task.getStatus() === 'done').map(({ tag }) => tag);

	findKoliBriElements(baseDir).forEach(({ isOpen, name, position, properties, tag }) => {
		const api = components.get(tag);
		if (!api) {
			if (!reportedTags.includes(tag)) {
				unknownComponents.push({ docs, position, reason: `\`${name}\` is not a component of the target version.` });
			}
			return;
		}
		properties
			.filter(({ key }) => !api.has(key))
			.forEach(({ name: property }) =>
				unknownProperties.push({ docs: getComponentUrl(tag), position, reason: `\`${name}\` does not support the property \`${property}\`.` }),
			);
		if (!isOpen) {
			const used = properties.map(({ key }) => key);
			api.forEach((isRequired, property) => {
				if (isRequired && !used.includes(property)) {
					missingProperties.push({ docs: getComponentUrl(tag), position, reason: `\`${name}\` requires the property \`${property}\`.` });
				}
			});
		}
	});

	return [
		{ findings: unknownComponents, title: 'Unknown components' },
		{ findings: unknownProperties, title: 'Unknown properties' },
		{ findings: missingProperties, title: 'Missing required properties' },
	];
}

const createSection = ({ findings, title }: Section): string =>
	`## ${title} (${findings.length})\n\n${findings
		.sort(comparePositions)
		.map(({ docs, position, reason }) => `- \`${position}\`: ${reason} ([documentation](${docs}))`)
		.join('\n')}`;

const createMessage = ({ docs, message, positions }: PostMessage): string =>
	[
		`- ${message.trim().replace(/\n/g, '\n  ')}${docs ? ` ([documentation](${docs}))` : ''}`,
		...(positions ?? []).map((position) => `  - \`${position}\``),
	].join('\n');

/** Lists what the migration leaves to the developer. Runs after the tasks have reported and the files are formatted. */
export function createReport({ baseDir, currentVersion, targetVersion }: ReportOptions): string {
	const targetMajor = semver.major(targetVersion);
	const docs = getBreakingChangesUrl(targetMajor);
	const messages = Array.from(POST_MESSAGES);
	const errors = messages.filter(({ type }) => type === 'error');
	const hints = messages.filter(({ type }) => type !== 'error');
	const api = readComponentApi(targetVersion);
	const sections = [...(api ? getApiSections(baseDir, api.components, docs) : []), { findings: getMarkedCode(baseDir, docs), title: 'Marked code' }].filter(
		({ findings }) => findings.length > 0,
	);

	const majors = Array.from({ length: Math.max(0, targetMajor - semver.major(currentVersion)) }, (_, index) => semver.major(currentVersion) + index + 1);
	const parts = [
		'# KoliBri migration report',
		`Migration of \`${baseDir}\` from version ${currentVersion} to ${targetVersion}. Every run of the migration replaces this file.`,
		api
			? `The components and their properties were checked against version ${api.version}. Values, callbacks and styles were not checked.`
			: `The components and their properties were not checked, because the types of \`@public-ui/components\` ${targetMajor} were not found.`,
	];
	if (majors.length > 0) {
		parts.push(`Breaking changes: ${majors.map((major) => `[version ${major}](${getBreakingChangesUrl(major)})`).join(', ')}`);
	}
	if (errors.length > 0) {
		parts.push(`## Errors (${errors.length})`, errors.map(createMessage).join('\n'));
	}
	parts.push(...sections.map(createSection));
	if (hints.length > 0) {
		parts.push(`## Notes of the migration tasks (${hints.length})`, hints.map(createMessage).join('\n'));
	}
	if (errors.length + sections.length + hints.length === 0) {
		parts.push('Nothing is left to do.');
	}
	return `${parts.join('\n\n')}\n`;
}
