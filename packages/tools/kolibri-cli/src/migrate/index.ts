import chalk from 'chalk';
import { exec } from 'child_process';
import { Command, Option } from 'commander';
import fs from 'fs';
import child_process from 'node:child_process';
import path from 'path';
import semver from 'semver';

import { Configuration } from '../types';
import { runOnCopy } from './dry-run';
import { getPreflightHints } from './preflight';
import { createReport, REPORT_FILE } from './report';
import { TaskRunner } from './runner/task-runner';
import { commonTasks } from './runner/tasks';
import { removedComponentTasks } from './runner/tasks/common/removed-components';
import { testTasks } from './runner/tasks/test';
import { v1Tasks } from './runner/tasks/v1';
import { getAssetTasks } from './runner/tasks/v1/assets';
import { v2Tasks } from './runner/tasks/v2';
import { v3Tasks } from './runner/tasks/v3';
import { v4Tasks } from './runner/tasks/v4';
import { v5Tasks } from './runner/tasks/v5';
import { v6Tasks } from './runner/tasks/v6';
import {
	formatPostMessage,
	getContentOfProjectPkgJson,
	getPackageManagerCommand,
	getVersionOfPublicUiComponents,
	getVersionOfPublicUiKoliBriCli,
	hasKoliBriTags,
	logAndCreateError,
	MODIFIED_FILES,
	POST_MESSAGES,
	setRemoveMode,
} from './shares/reuse';
import { REMOVE_MODE, RemoveMode } from './types';

type MigrateOption = {
	dryRun: boolean;
	format: boolean;
	ignoreGreaterVersion: boolean;
	ignoreUncommittedChanges: boolean;
	overwriteCurrentVersion: string;
	overwriteTargetVersion: string;
	removeMode: RemoveMode;
	testTasks: boolean;
};
const currentVersionOfPublicUi = getVersionOfPublicUiComponents();
const targetVersionOfPublicUi = getVersionOfPublicUiKoliBriCli();

/**
 * This function is used to register the migrate command.
 * @param {Command} program The program object to register the command
 */
export default function (program: Command): void {
	program
		.command('migrate')
		.description('This command migrates KoliBri code to the current version.')
		.argument('[string]', 'Source code folder to migrate', 'src')
		.addOption(new Option('--dry-run', 'Show the changes and the report without writing files, executing commands or installing dependencies').default(false))
		.addOption(new Option('--format', 'Try to format the modified files with prettier').default(true))
		.addOption(
			new Option('--overwrite-current-version <version>', 'Migrate from this current version instead of the installed version of KoliBri').default(
				currentVersionOfPublicUi,
			),
		)
		.addOption(
			new Option('--overwrite-target-version <version>', 'Migrate to this target version instead of the version of the CLI').default(targetVersionOfPublicUi),
		)
		.addOption(new Option('--ignore-greater-version', 'Allows execution with greater versions').default(false))
		.addOption(new Option('--ignore-uncommitted-changes', 'Allows execution with uncommitted changes').default(false))
		.addOption(new Option('--remove-mode <mode>', 'Prefix property name or delete property').choices(REMOVE_MODE).default('prefix'))
		.addOption(new Option('--test-tasks', 'Run additional test tasks').default(false).hideHelp())
		.action((baseDir: string, options: MigrateOption) => {
			exec('git status --porcelain', (err, stdout) => {
				if (err) {
					console.error(`exec error: ${err.message}`);
					process.exitCode = 1;
					return;
				}

				if (!semver.valid(options.overwriteCurrentVersion)) {
					throw logAndCreateError('Please specify a valid version for the --overwrite-current-version option.');
				}

				if (!semver.valid(options.overwriteTargetVersion)) {
					throw logAndCreateError('Please specify a valid version for the --overwrite-target-version option.');
				}

				if (!baseDir) {
					throw logAndCreateError('Please specify the source code folder to migrate.');
				}

				if (!options.dryRun && !options.ignoreUncommittedChanges && stdout) {
					throw logAndCreateError('There are uncommitted changes', 'If you want to ignore this, use the --ignore-uncommitted-changes option.');
				}

				setRemoveMode(options.removeMode);

				console.log(`
Current version of @public-ui/*: ${options.overwriteCurrentVersion}
Target version of @public-ui/*: ${options.overwriteTargetVersion}
Source folder to migrate: ${baseDir}
`);

				if (!fs.existsSync(baseDir)) {
					const absolutePath = path.resolve(process.cwd(), baseDir);
					throw logAndCreateError(
						`The specified source folder "${absolutePath}" (${baseDir}) does not exist or is inaccessible. Please check the path and try again.`,
					);
				}
				if (!hasKoliBriTags(baseDir)) {
					const absolutePath = path.resolve(process.cwd(), baseDir);
					console.log(
						chalk.yellow(`No KoliBri components (web or React) found under "${absolutePath}" (${baseDir}). Check the path or your task configuration.`),
					);
				}

				if (!options.ignoreGreaterVersion && semver.lt(options.overwriteTargetVersion, options.overwriteCurrentVersion)) {
					throw logAndCreateError(
						'Your current version of @public-ui/components is greater than the version of @public-ui/kolibri-cli. Please update @public-ui/kolibri-cli or force the migration with --ignore-greater-version.',
					);
				}

				const hints = getPreflightHints(options.overwriteTargetVersion);
				if (hints.length > 0) {
					console.log(chalk.yellow(`Check before the migration:\n${hints.map((hint) => `- ${hint}`).join('\n')}`));
				}

				/**
				 * Migrates the project in the current working directory.
				 * @param getDiff returns the changes, only defined for a dry run
				 * @param project folder of the project, only defined for a dry run
				 */
				async function migrateProject(getDiff?: () => string, project?: string): Promise<void> {
					const configFile = path.resolve(process.cwd(), '.kolibri.config.json');
					let config: Configuration = {};
					if (fs.existsSync(configFile)) {
						try {
							config = JSON.parse(fs.readFileSync(configFile, 'utf8')) as Configuration;
						} catch (e) {
							// ignore
						}
					}

					const runner = new TaskRunner(baseDir, options.overwriteTargetVersion, options.overwriteCurrentVersion, config);
					runner.registerTasks(commonTasks);
					runner.registerTasks(v1Tasks);
					runner.registerTasks(v2Tasks);
					runner.registerTasks(v3Tasks);
					runner.registerTasks(v4Tasks);
					runner.registerTasks(v5Tasks);
					runner.registerTasks(v6Tasks);
					runner.registerTasks(removedComponentTasks);
					runner.registerTasks(getAssetTasks(baseDir, options.overwriteCurrentVersion, options.overwriteTargetVersion));

					if (options.testTasks) {
						runner.registerTasks(testTasks);
					}

					/**
					 * Creates a replacer function for the package.json file.
					 * @param {string} version Version to set
					 * @returns {string} The replacer function
					 */
					function createVersionReplacer(version: string) {
						return (...args: string[]) => {
							if (args[1] === '@public-ui/kolibri-cli') {
								return `"${args[1]}": "${args[2]}"`;
							}
							return `"${args[1]}": "${version}"`;
						};
					}

					/**
					 * Sets the version of the @public-ui/* packages in the package.json file.
					 * @param {string} version Version to set
					 */
					function setVersionOfPublicUiPackages(version: string) {
						let packageJson = getContentOfProjectPkgJson();
						packageJson = packageJson.replace(/"(@public-ui\/[^"]+)":\s*"(.*)"/g, createVersionReplacer(version));
						fs.writeFileSync(path.resolve(process.cwd(), 'package.json'), packageJson);
						runner.setProjectVersion(version);
						console.log(`- Update @public-ui/* to version ${version}`);
					}

					/**
					 * Runs all tasks, sets the target version and installs the dependencies once.
					 */
					async function runMigration() {
						// Start version is the current project version (from package.json or --overwrite-current-version)
						const startVersion = options.overwriteCurrentVersion;
						// Target version is --overwrite-target-version (CLI version = migration target)
						const targetVersion = options.overwriteTargetVersion;

						console.log(`\nMigration path: ${startVersion} → ${targetVersion}`);

						// Run all tasks (they transform the code, not the dependencies)
						runner.run();

						// Write final target version to package.json (only once)
						setVersionOfPublicUiPackages(targetVersion);

						if (getDiff) {
							finish();
							return;
						}

						// Install only once at the end
						console.log(`\nInstalling dependencies once...`);
						await new Promise<void>((resolve) => {
							const command = getPackageManagerCommand('install');
							exec(command, (err) => {
								if (err) {
									POST_MESSAGES.add({ message: `The command "${command}" failed: ${err.message}`, type: 'error' });
								} else {
									console.log(`Dependencies installed successfully.`);
								}
								resolve();
							});
						});

						finish();
					}

					/**
					 * Prints the status of the task runner and the modified files.
					 */
					function finish() {
						console.log(`
Status of all executed Tasks:`);

						const status = runner.getStatus(true);

						// Merge config with current config of Runner
						config = {
							migrate: {
								tasks: {
									...status.config.migrate?.tasks,
									...config.migrate?.tasks,
								},
							},
						};

						fs.writeFileSync(configFile, JSON.stringify(config, null, 2));

						console.log(`
Modified files: ${MODIFIED_FILES.size}`);
						MODIFIED_FILES.forEach((file) => {
							console.log(`- ${path.relative(process.cwd(), file)}`);
						});

						if (MODIFIED_FILES.size === 0) {
							console.log(chalk.yellow(`No files were modified. Verify the folder "${baseDir}" or check your .kolibri.config.json tasks.`));
						}

						if (MODIFIED_FILES.size > 0 && options.format) {
							console.log(`
We try to format the modified files with prettier...`);

							try {
								// The launchers of pnpm in `.bin` use relative paths, which do not resolve through the linked `node_modules` of a dry run.
								const prefix = project ? ['--prefix', project] : [];
								child_process.execFileSync('npx', [...prefix, 'prettier', '-w', ...Array.from(MODIFIED_FILES)], {
									encoding: 'utf-8',
								});
								console.log(`Modified files have been formatted.`);
							} catch (e) {
								console.log(`Modified files could not be formatted. Please format them manually: npx prettier ${baseDir} -w`);
							}
							console.log();
						}

						runner.report();

						const report = createReport({ baseDir, currentVersion: options.overwriteCurrentVersion, targetVersion: options.overwriteTargetVersion });
						if (getDiff) {
							console.log(`\nChanges of the dry run:\n\n${getDiff()}\nContent of ${REPORT_FILE}:\n\n${report}`);
						} else {
							fs.writeFileSync(path.resolve(process.cwd(), REPORT_FILE), report);
						}

						if (Array.from(POST_MESSAGES).some(({ type }) => type === 'error')) {
							process.exitCode = 1;
							console.log(
								chalk.red(`
${chalk.bold.bgRed(`The migration finished with errors.`)} Please resolve the errors listed below and check the modified files.`),
							);
						} else if (getDiff) {
							console.log(chalk.cyan(`\n${chalk.bold.bgCyan(`The dry run is complete.`)} Your project was not changed.`));
							return;
						} else {
							console.log(
								chalk.cyan(`
${chalk.bold.bgCyan(`The migration is complete.`)} Please check the modified files and commit them if necessary.`),
							);
						}
						console.log(`\nThe report ${chalk.bold(REPORT_FILE)} lists what is left to do.`);

						if (POST_MESSAGES.size > 0) {
							console.log(`
${chalk.bold.bgYellow(`Additional information:`)}`);
							POST_MESSAGES.forEach((message) => {
								switch (message.type) {
									case 'error':
										console.log(chalk.red(`- ${formatPostMessage(message)}`));
										break;
									case 'warn':
										console.log(chalk.yellow(`- ${formatPostMessage(message)}`));
										break;
									default:
										console.log(chalk.blue(`- ${formatPostMessage(message)}`));
										break;
								}
							});
						}

						console.log(
							chalk.magenta(`
Despite the best possible preparation of migration steps, we will certainly not be able to fully migrate every individual source code in the project. After running the migration tool, please see where you may still need to help yourself and feel free to provide feedback on what we can improve.

After all the changes are made, the modified files are formatted using Prettier.

When migrating the labels, the text (innerText) is assigned 1 to 1 to the _label property. There could be the following situation, where manual corrections have to be made: ${chalk.italic.white(
								`_label={\`I am {count} years old.\`}`,
							)} -> ${chalk.italic.white(`_label={\`I am \${count} years old.\`}`)} (add a $)

Afterwards, it may be that functions or themes have changed or are no longer included in newer major versions. This should be checked finally and corrected manually if necessary.

If something is wrong, the migration can be reverted with ${chalk.italic.white(
								`git reset --hard`,
							)} or by discarding the affected files. The migration does not commit, so uncommitted changes from before the migration are lost, too. New files are not reverted, ${chalk.italic.white(
								`git status`,
							)} lists them. For more information, read the troubleshooting section in the README.`),
						);
					}

					const status = runner.getStatus();
					console.log(`
Execute ${status.total} registered tasks...`);
					await runMigration();
				}

				(options.dryRun ? runOnCopy(baseDir, migrateProject) : migrateProject()).catch((error) => {
					console.error('Migration failed:', error);
					process.exit(1);
				});
			});
		});
}
