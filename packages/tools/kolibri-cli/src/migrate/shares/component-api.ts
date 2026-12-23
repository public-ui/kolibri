import fs from 'fs';
import path from 'path';
import semver from 'semver';
import ts from 'typescript';

import { visit } from './script';

export type ComponentApi = {
	/** Properties in camel case by tag name in kebab case. The value tells whether the property is required. */
	components: Map<string, Map<string, boolean>>;
	/** Names the package exports. Missing if its entry point was not found. */
	exports?: Set<string>;
	/** Paths of the package that may be imported, e.g. `.` or `./assets/*`. */
	paths: string[];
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

/** Names the entry point of the types exports, including the ones it re-exports. */
function readExports(entryPoint: string): Set<string> | undefined {
	const program = ts.createProgram([entryPoint], { noLib: true, skipLibCheck: true, types: [] });
	const source = program.getSourceFile(entryPoint);
	const symbol = source && program.getTypeChecker().getSymbolAtLocation(source);
	return (
		symbol &&
		new Set(
			program
				.getTypeChecker()
				.getExportsOfModule(symbol)
				.map(({ name }) => name),
		)
	);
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
			const { exports = {}, version } = JSON.parse(fs.readFileSync(path.join(folder, 'package.json'), 'utf8')) as { exports?: object; version: string };
			return semver.major(version) === semver.major(targetVersion) && fs.existsSync(declarations)
				? [{ declarations, folder, paths: Object.keys(exports), version }]
				: [];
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
	return { components, exports: readExports(path.join(candidate.folder, 'dist/types/index.d.ts')), paths: candidate.paths, version: candidate.version };
}
