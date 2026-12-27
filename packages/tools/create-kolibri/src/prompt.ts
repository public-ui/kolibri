import { createInterface } from 'node:readline/promises';

import { getTemplate, templates, type TemplateMeta } from './templates.js';

/**
 * Asks for what is missing — project name and/or template — interactively. The terminal prompt
 * keeps the CLI usable without a `--template` flag, like a `npm create` without arguments.
 */
export const promptProject = async (defaultName: string, defaultTemplate?: TemplateMeta): Promise<{ name: string; template: TemplateMeta }> => {
	const readline = createInterface({ input: process.stdin, output: process.stdout });

	try {
		let template = defaultTemplate;

		if (!template) {
			console.log('\nTemplate list:');
			for (const [index, entry] of templates.entries()) {
				console.log(`  ${index + 1}. ${entry.title.padEnd(14)} ${entry.description}`);
			}
		}

		while (!template) {
			const answer = (await readline.question(`\nWhich template? (1-${templates.length} or name): `)).trim();
			template = templates[Number(answer) - 1] ?? getTemplate(answer.toLowerCase());
			if (!template) {
				console.log(
					`Unknown template "${answer}". Choose a number between 1 and ${templates.length} or one of: ${templates.map((entry) => entry.name).join(', ')}.`,
				);
			}
		}

		const name = (await readline.question(`\nProject name (${defaultName}): `)).trim() || defaultName;

		return { name, template };
	} finally {
		readline.close();
	}
};
