#!/usr/bin/env node

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const outputIndex = args.indexOf('--output');
const outputPath = outputIndex === -1 ? 'docs/LICENSE_REPORTS.md' : args[outputIndex + 1];

if (!outputPath) {
	console.error('Usage: node scripts/license-reports.mjs [--output <docs/LICENSE_REPORTS.md>]');
	process.exit(1);
}

/*
 * Reported is every tracked package below `packages/` except the excluded ones, so newly added
 * packages are monitored without a script change and one script version fits every branch with
 * its own package layout. Enumerated via git, so gitignored build outputs are never picked up.
 * Excluded are generated or internal-only packages without reportable dependencies.
 */
const excludedPackages = new Set([
	'packages/adapters/react-hook-form-adapter',
	'packages/adapters/vaadin',
	'packages/ecl-icons',
	'packages/samples/angular',
	'packages/samples/presentation',
	'packages/test-tag-name-transformer',
	'packages/tools/benchmark-tests',
	'packages/tools/hydrate-server',
	'packages/tools/size-gate',
	'packages/tools/visual-review',
	'packages/tools/visual-review-gitlab',
	'packages/unstyled',
]);

const segmentPrefixes = { adapters: 'adapter', samples: 'sample', themes: 'theme', tools: 'tools' };

const reportTargets = [
	{ name: 'root', packageJsonPath: 'package.json' },
	...execFileSync('git', ['ls-files', '--', ':(glob)packages/*/package.json', ':(glob)packages/*/*/package.json', ':(glob)packages/*/*/*/package.json'], {
		encoding: 'utf8',
	})
		.split('\n')
		.filter((packageJsonPath) => packageJsonPath !== '' && !excludedPackages.has(packageJsonPath.replace(/\/package\.json$/, '')))
		.map((packageJsonPath) => {
			const segments = packageJsonPath
				.replace(/\/package\.json$/, '')
				.replace(/^packages\//, '')
				.split('/');
			const prefix = segmentPrefixes[segments[0]] ?? segments[0];
			const name = segments.length === 1 && segments[0] === 'themes' ? 'themes' : [prefix, ...segments.slice(1)].join('-');
			return { name, packageJsonPath };
		}),
].sort((a, b) => a.name.localeCompare(b.name));

const escapeMarkdownCell = (value) =>
	String(value).replaceAll('\\', '\\\\').replaceAll('|', '\\|').replaceAll('\r\n', '<br>').replaceAll('\n', '<br>').replaceAll('\r', '<br>');

const runLicenseReport = (packageJsonPath) => {
	const result = spawnSync('pnpm', ['exec', 'license-report', '--output=json', `--package=${packageJsonPath}`], {
		encoding: 'utf8',
	});

	if (result.status !== 0) {
		const stderr = (result.stderr || '').trim();
		const stdout = (result.stdout || '').trim();
		const details = stderr || stdout || `Command failed with exit code ${result.status}`;
		throw new Error(details);
	}

	let parsed;
	try {
		parsed = JSON.parse(result.stdout);
	} catch (error) {
		throw new Error(`Invalid JSON output: ${error.message}`);
	}

	if (!Array.isArray(parsed)) {
		throw new Error('Expected JSON array output from license-report');
	}

	return parsed;
};

const lines = ['# License Reports', '', '> Overview of licenses for all packages in Kolibri.', ''];
const errors = [];

for (const target of reportTargets) {
	try {
		const report = runLicenseReport(target.packageJsonPath);

		lines.push(`## ${target.name}`);
		lines.push('');
		lines.push('| Package | License | Version | Author |');
		lines.push('| --- | --- | --- | --- |');

		const sortedDeps = [...report].sort((a, b) => {
			const licenseCompare = (a.licenseType || '').localeCompare(b.licenseType || '');
			if (licenseCompare !== 0) return licenseCompare;
			return (a.name || '').localeCompare(b.name || '');
		});

		for (const dep of sortedDeps) {
			const name = escapeMarkdownCell(dep.name || 'unknown');
			const license = escapeMarkdownCell(dep.licenseType || 'unknown');
			const version = escapeMarkdownCell(dep.installedVersion || '–');
			const author = escapeMarkdownCell(dep.author ? dep.author.split('<')[0].trim() : '–');

			lines.push(`| ${name} | ${license} | ${version} | ${author} |`);
		}

		lines.push('');
	} catch (error) {
		errors.push(`${target.name} (${target.packageJsonPath}): ${error.message}`);
	}
}

if (errors.length > 0) {
	console.error('Failed to generate one or more license reports:');
	for (const error of errors) {
		console.error(`- ${error}`);
	}
	process.exit(1);
}

const outputDir = path.dirname(outputPath);
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(outputPath, `${lines.join('\n')}\n`, 'utf8');

console.log(`License report generated: ${outputPath}`);
