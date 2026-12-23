import fs from 'fs';
import path from 'path';
import semver from 'semver';
import ts from 'typescript';

import { visit } from './script';

export type ComponentApi = {
	/** Properties in camel case by tag name in kebab case. The value tells whether the property is required. */
	components: Map<string, Map<string, boolean>>;
	version: string;
};

/** Converts `KolInputText` to `kol-input-text`. */
export const toTagName = (name: string): string => name.replace(/(?<=[a-z0-9])[A-Z]/g, (letter) => `-${letter}`).toLowerCase();

function getPackageFolders(): string[] {
	const folders = [path.resolve(process.cwd(), 'node_modules/@public-ui/components')];
	try {
		folders.push(path.dirname(require.resolve('@public-ui/components/package.json')));
	} catch {
		// The project may still provide the package.
	}
	return folders;
}

/**
 * Reads the API of the components from the package of the project or, before the installation, from the one of the CLI.
 * The type declarations are the source, because the `custom-elements.json` misses the properties without an attribute.
 * @returns `undefined` if neither package has the major version of the target.
 */
export function readComponentApi(targetVersion: string): ComponentApi | undefined {
	const candidates = getPackageFolders().flatMap((folder) => {
		const declarations = path.join(folder, 'dist/types/components.d.ts');
		try {
			const { version } = JSON.parse(fs.readFileSync(path.join(folder, 'package.json'), 'utf8')) as { version: string };
			return semver.major(version) === semver.major(targetVersion) && fs.existsSync(declarations) ? [{ declarations, version }] : [];
		} catch {
			return [];
		}
	});
	const candidate = candidates.find(({ version }) => version === targetVersion) ?? candidates[0];
	if (!candidate) {
		return undefined;
	}

	const components: ComponentApi['components'] = new Map();
	const source = ts.createSourceFile(candidate.declarations, fs.readFileSync(candidate.declarations, 'utf8'), ts.ScriptTarget.Latest, true);
	visit(source, (node) => {
		if (!ts.isModuleDeclaration(node) || node.name.text !== 'LocalJSX' || !node.body || !ts.isModuleBlock(node.body)) {
			return;
		}
		node.body.statements.filter(ts.isInterfaceDeclaration).forEach(({ members, name }) => {
			if (/^Kol(?!.*Attributes$)/.test(name.text)) {
				components.set(
					toTagName(name.text),
					new Map(
						members
							.filter(ts.isPropertySignature)
							.map((member) => [(member.name as ts.StringLiteral | ts.Identifier).text, !member.questionToken] as const)
							.filter(([property]) => property.startsWith('_')),
					),
				);
			}
		});
	});
	return { components, version: candidate.version };
}
