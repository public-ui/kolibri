import semver from 'semver';
import ts from 'typescript';

import { FileExtension, MARKUP_EXTENSIONS } from '../types';
import { removedComponentTasks } from './runner/tasks/common/removed-components';
import { ComponentApi, readComponentApi } from './shares/component-api';
import { getBreakingChangesUrl, getComponentUrl } from './shares/docs';
import { findKoliBriElements } from './shares/elements';
import { filterFilesByExt, POST_MESSAGES, PostMessage } from './shares/reuse';
import {
	findMatches,
	forEachScript,
	formatPosition,
	getComments,
	getImportedName,
	getNamedImports,
	getPosition,
	SCRIPT_FILE_EXTENSIONS,
} from './shares/script';

const COMPONENTS_PACKAGE = '@public-ui/components';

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

/** Finds the components in comments of JSX files. The tasks do not change comments. */
function getCommentedCode(baseDir: string, docs: string): Finding[] {
	const findings = new Map<string, Finding>();
	['<Kol', '<kol-'].forEach((keyword) =>
		forEachScript(baseDir, keyword, (source, file) => {
			if (!/\.(js|jsx|tsx)$/.test(file)) {
				return;
			}
			getComments(source).forEach(({ start, text }) =>
				Array.from(text.matchAll(/<(Kol[A-Z][A-Za-z]*|kol-[a-z-]+)/g), ({ 1: name, index }) => {
					const position = formatPosition(file, source.getLineAndCharacterOfPosition(start + index).line + 1);
					findings.set(`${position} ${name}`, { docs, position, reason: `\`${name}\` is commented out and was not migrated.` });
				}),
			);
		}),
	);
	return Array.from(findings.values());
}

/** Checks the imports from the components package against the exports of the target version. */
function getMissingExports(baseDir: string, { exports, paths }: ComponentApi, docs: string): Finding[] {
	const findings: Finding[] = [];
	const reportedNames = removedComponentTasks.filter((task) => task.getStatus() === 'done').flatMap(({ names }) => names);
	const isPath = (specifier: string) =>
		paths.length === 0 || paths.some((path) => (path.endsWith('*') ? specifier.startsWith(path.slice(0, -1)) : specifier === path));

	forEachScript(baseDir, COMPONENTS_PACKAGE, (source) => {
		source.statements.filter(ts.isImportDeclaration).forEach((statement) => {
			const { text } = statement.moduleSpecifier as ts.StringLiteral;
			if (text.startsWith(`${COMPONENTS_PACKAGE}/`) && !isPath(text.replace(COMPONENTS_PACKAGE, '.'))) {
				findings.push({ docs, position: getPosition(statement), reason: `\`${text}\` is no path the package exports.` });
			}
		});
		if (exports) {
			getNamedImports(source, (specifier) => specifier === COMPONENTS_PACKAGE)
				.filter((specifier) => !exports.has(getImportedName(specifier)) && !reportedNames.includes(getImportedName(specifier)))
				.forEach((specifier) =>
					findings.push({
						docs,
						position: getPosition(specifier),
						reason: `\`${COMPONENTS_PACKAGE}\` does not export \`${getImportedName(specifier)}\`. Derive the type of a property from the element, e.g. \`HTMLKolAlertElement['_type']\`.`,
					}),
				);
		}
	});
	return findings;
}

/** Removes duplicates, because several elements may share the object of a spread. */
const getUnique = (findings: Finding[]): Finding[] =>
	Array.from(new Map(findings.map((finding) => [`${finding.position} ${finding.reason}`, finding])).values());

/** Checks the components in the code against the API of the target version. */
function getApiSections(baseDir: string, { components, values }: ComponentApi, docs: string): Section[] {
	const unknownComponents: Finding[] = [];
	const unknownProperties: Finding[] = [];
	const invalidValues: Finding[] = [];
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
			.forEach(({ name: property, position: propertyPosition = position }) =>
				unknownProperties.push({
					docs: getComponentUrl(tag),
					position: propertyPosition,
					reason: `\`${name}\` does not support the property \`${property}\`.`,
				}),
			);
		properties.forEach(({ key, name: property, position: propertyPosition = position, value }) => {
			const allowedValues = values.get(`${tag} ${key}`);
			if (value !== undefined && allowedValues && !allowedValues.includes(value)) {
				invalidValues.push({
					docs: getComponentUrl(tag),
					position: propertyPosition,
					reason: `\`${name}\` ignores the value "${value}" of the property \`${property}\`. Use one of: ${allowedValues.join(', ')}.`,
				});
			}
		});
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
		{ findings: getUnique(unknownProperties), title: 'Unknown properties' },
		{ findings: getUnique(invalidValues), title: 'Invalid values' },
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
	const sections = [
		...(api ? [...getApiSections(baseDir, api, docs), { findings: getMissingExports(baseDir, api, docs), title: 'Missing exports' }] : []),
		{ findings: getMarkedCode(baseDir, docs), title: 'Marked code' },
		{ findings: getCommentedCode(baseDir, docs), title: 'Commented-out code' },
	].filter(({ findings }) => findings.length > 0);

	const majors = Array.from({ length: Math.max(0, targetMajor - semver.major(currentVersion)) }, (_, index) => semver.major(currentVersion) + index + 1);
	const parts = [
		'# KoliBri migration report',
		`Migration of \`${baseDir}\` from version ${currentVersion} to ${targetVersion}. Every run of the migration replaces this file.`,
		api
			? `The components and their properties were checked against version ${api.version}. Values were checked if the code sets a text or a number and the property takes a list of them. Callbacks and styles were not checked.`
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
