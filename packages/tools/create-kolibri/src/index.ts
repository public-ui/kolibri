#!/usr/bin/env node

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { printBanner, printError, printHelp, printNextSteps } from './banner.js';
import { detectPackageManager, installDependencies } from './install.js';
import { promptProject } from './prompt.js';
import { getTemplate, templateNames } from './templates.js';
import { unpackTemplate } from './unpack.js';

type Arguments = {
	force: boolean;
	help: boolean;
	install: boolean;
	name?: string;
	template?: string;
	version: boolean;
};

const parseArguments = (argv: string[]): Arguments | string => {
	const args: Arguments = { force: false, help: false, install: false, version: false };
	const positionals: string[] = [];

	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i];
		switch (arg) {
			case '-h':
			case '--help': {
				args.help = true;
				break;
			}
			case '-v':
			case '--version': {
				args.version = true;
				break;
			}
			case '--force': {
				args.force = true;
				break;
			}
			case '--install': {
				args.install = true;
				break;
			}
			case '-t':
			case '--template': {
				const value = argv[i + 1];
				if (!value || value.startsWith('-')) {
					return 'The --template option expects a template name, for example --template react.';
				}
				args.template = value;
				i++;
				break;
			}
			default: {
				if (arg.startsWith('-')) {
					if (arg.startsWith('--template=')) {
						args.template = arg.slice('--template='.length);
					} else {
						return `Unknown option "${arg}". Use --help to see all options.`;
					}
				} else if (positionals.length === 0) {
					positionals.push(arg);
				} else {
					return `Unexpected argument "${arg}". Only one project name is allowed.`;
				}
			}
		}
	}

	args.name = positionals[0];
	return args;
};

const getVersion = (): string => (JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }).version;

const validateName = (name: string): string | undefined => {
	if (path.isAbsolute(name) || name.split(path.sep).includes('..')) {
		return 'The project name must be a relative path without "..".';
	}
	return undefined;
};

const runCli = async (): Promise<void> => {
	const version = getVersion();
	const args = parseArguments(process.argv.slice(2));

	if (typeof args === 'string') {
		printError(args);
		process.exit(1);
	}

	if (args.help) {
		printHelp(version, templateNames());
		return;
	}
	if (args.version) {
		console.log(version);
		return;
	}

	printBanner(version);

	let projectName = args.name;
	let templateName = args.template;

	if (!projectName || !templateName) {
		if (!process.stdin.isTTY) {
			printError(
				`A project name${projectName ? '' : ' and'} template${templateName ? '' : ' name'} is required in non-interactive mode, for example:\n  npm create kolibri@latest my-project -- --template react\n\nAvailable templates: ${templateNames().join(', ')}`,
			);
			process.exit(1);
		}
		const prompted = await promptProject(projectName ?? 'my-kolibri-project', templateName ? getTemplate(templateName) : undefined);
		projectName = projectName ?? prompted.name;
		templateName = templateName ?? prompted.template.name;
	}

	const invalidName = validateName(projectName);
	if (invalidName) {
		printError(invalidName);
		process.exit(1);
	}

	const template = getTemplate(templateName);
	if (!template) {
		printError(`Unknown template "${templateName}". Available templates: ${templateNames().join(', ')}`);
		process.exit(1);
	}

	const targetDir = path.resolve(projectName);
	if (existsSync(targetDir) && readdirSync(targetDir).length > 0 && !args.force) {
		printError(`The target directory "${projectName}" is not empty. Use --force to unpack into it anyway.`);
		process.exit(1);
	}

	try {
		unpackTemplate(template.name, targetDir, version, projectName);
	} catch (error) {
		printError(`Unpacking the "${template.name}" template failed: ${error instanceof Error ? error.message : String(error)}`);
		process.exit(1);
	}

	const manager = detectPackageManager();
	let installed = false;
	if (args.install) {
		try {
			installDependencies(targetDir);
			installed = true;
		} catch (error) {
			printError(error instanceof Error ? error.message : String(error));
		}
	}

	printNextSteps(path.relative(process.cwd(), targetDir) || '.', manager, installed);
};

void runCli();
