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
	/** Values by tag name and property (`kol-alert _type`), if the type is a list of texts or numbers. */
	values: Map<string, string[]>;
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

/** Visits the components and their properties. */
function visitProperties(
	source: ts.SourceFile,
	onProperty: (tag: string, property: string, signature: ts.PropertySignature) => void,
	onComponent?: (tag: string) => void,
): void {
	visit(source, (node) => {
		if (!ts.isModuleDeclaration(node) || node.name.text !== 'LocalJSX' || !node.body || !ts.isModuleBlock(node.body)) {
			return;
		}
		node.body.statements.filter(ts.isInterfaceDeclaration).forEach(({ members, name }) => {
			if (/^Kol(?!.*Attributes$)/.test(name.text)) {
				const tag = toTagName(name.text);
				onComponent?.(tag);
				members.filter(ts.isPropertySignature).forEach((member) => {
					const property = (member.name as ts.StringLiteral | ts.Identifier).text;
					if (property.startsWith('_')) {
						onProperty(tag, property, member);
					}
				});
			}
		});
	});
}

/** Reads what only the resolved types tell: the exports of the entry point and the values of the properties. */
function readTypes(entryPoint: string, declarations: string): Pick<ComponentApi, 'exports' | 'values'> {
	const program = ts.createProgram([declarations, entryPoint], { lib: ['lib.es2022.d.ts'], skipLibCheck: true, strict: true, types: [] });
	const checker = program.getTypeChecker();
	const source = program.getSourceFile(entryPoint);
	const symbol = source && checker.getSymbolAtLocation(source);
	const values: ComponentApi['values'] = new Map();
	visitProperties(program.getSourceFile(declarations) as ts.SourceFile, (tag, property, { type }) => {
		const propertyType = type && checker.getNonNullableType(checker.getTypeAtLocation(type));
		const types = propertyType?.isUnion() ? propertyType.types : [propertyType];
		const literals = types.flatMap((element) => (element?.isStringLiteral() || element?.isNumberLiteral() ? [String(element.value)] : []));
		if (literals.length === types.length) {
			values.set(`${tag} ${property}`, literals);
		}
	});
	return { exports: symbol && new Set(checker.getExportsOfModule(symbol).map(({ name }) => name)), values };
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
	visitProperties(
		source,
		(tag, property, { questionToken }) => components.get(tag)?.set(property, !questionToken),
		(tag) => components.set(tag, new Map()),
	);
	const types = readTypes(path.join(candidate.folder, 'dist/types/index.d.ts'), candidate.declarations);
	return { ...types, components, paths: candidate.paths, version: candidate.version };
}
