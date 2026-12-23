const BANNER = `
,--. ,--.         ,--. ,--. ,-----.           ,--.
|  .'   /  ,---.  |  | \`--' |  |) /_  ,--.--. \`--'
|  .   '  | .-. | |  | ,--. |  .-.  \\ |  .--' ,--.
|  |\\   \\ | '-' ' |  | |  | |  '--' / |  |    |  |
\`--' \`--´  \`---´  \`--' \`--' \`------´  \`--'    \`--'
🚹 The accessible HTML-Standard | 👉 https://public-ui.github.io
`;

const bold = (text: string): string => `\x1b[1m${text}\x1b[0m`;
const cyan = (text: string): string => `\x1b[36m${text}\x1b[0m`;
const green = (text: string): string => `\x1b[32m${text}\x1b[0m`;

export const printBanner = (version: string): void => {
	console.log(cyan(BANNER));
	console.log(`${bold('🚀 Welcome to KoliBri')} (v${version})\n`);
};

export const printError = (message: string): void => {
	console.error(`\n❌ ${message}\n`);
};

export const printHelp = (version: string): void => {
	console.log(`Usage: npm create kolibri@latest <project-name> -- --template <name>

Options:
  -t, --template <name>   Template to use (${['angular', 'astro', 'html', 'nextjs', 'nuxt', 'react', 'react-router', 'vue'].join(', ')})
  --install               Install dependencies right after unpacking
  --force                 Overwrite a non-empty target directory
  -h, --help              Show this help
  -v, --version           Show the version (${version})

Without --template the CLI asks for the template interactively.
After creating, run "${cyan('cd <project>')}" and "${cyan('npm run dev')}" to start the project.`);
};

export const printNextSteps = (targetDir: string, manager: string, installed: boolean): void => {
	console.log(`\n${green('✔')} Project created in ${bold(targetDir)}\n`);
	console.log('Next steps:');
	console.log(`  cd ${cyan(targetDir)}`);
	if (!installed) {
		console.log(`  ${cyan(`${manager} install`)}`);
	}
	console.log(`  ${cyan(`${manager} run dev`)}\n`);
};
