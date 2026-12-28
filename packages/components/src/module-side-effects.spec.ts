import fs from 'node:fs';
import path from 'node:path';
import * as ts from 'typescript';

/**
 * `package.json` declares the modules of this package free of side effects, also those of the Stencil
 * collection (`dist/collection`), which other Stencil projects compile file by file. A bundler drops a module
 * whose exports are unused, together with every statement at its top level. So the top level of a source file
 * may only declare (imports, exports, functions, classes, types, enums, variables), and the initial value of a
 * variable may not use a browser global such as `window` or `customElements`. The statements below run on import
 * anyway; each only changes state of its own module or logs a hint, so dropping them with an unused module changes
 * nothing. A new statement at the top level belongs into a function that is called where it is needed (for global
 * setup: `global/script.ts`) or, after checking that dropping it is harmless, into this list.
 */
const ALLOWED: Record<string, string> = {
	'components/badge/component.tsx': 'feature hint on the console',
	'core/bootstrap.ts': 'shareThemeStore(), also called by global/script.ts',
	'enums/bund.ts': 'fills BUND_LOGO_TEXT_MAP of its own module',
	'i18n.ts': 'switches its own translate function in test mode',
	'schema/utils/a11y.tipps.ts': 'feedback hint on the console',
	'schema/utils/dev.utils.ts': 'initialises its own runtime mode',
	'utils/dev.utils.ts': 'switches its own nonce function in test mode',
};

const SRC = __dirname;

const sourceFiles = (dir: string): string[] =>
	fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) return entry.name === 'test' || entry.name === 'e2e' ? [] : sourceFiles(full);
		return /\.tsx?$/.test(entry.name) && !/\.(d|spec|e2e|test)\.tsx?$/.test(entry.name) ? [full] : [];
	});

const isDeclaration = (statement: ts.Statement): boolean =>
	ts.isImportDeclaration(statement) ||
	ts.isImportEqualsDeclaration(statement) ||
	ts.isExportDeclaration(statement) ||
	ts.isExportAssignment(statement) ||
	ts.isFunctionDeclaration(statement) ||
	ts.isClassDeclaration(statement) ||
	ts.isInterfaceDeclaration(statement) ||
	ts.isTypeAliasDeclaration(statement) ||
	ts.isEnumDeclaration(statement) ||
	ts.isModuleDeclaration(statement) ||
	ts.isVariableStatement(statement) ||
	ts.isEmptyStatement(statement);

/** Browser globals that the initial value of a top-level variable may not use: they reach state outside the module. */
const BROWSER_GLOBALS = new Set([
	'addEventListener',
	'customElements',
	'document',
	'globalThis',
	'queueMicrotask',
	'requestAnimationFrame',
	'setInterval',
	'setTimeout',
	'window',
]);

/** True for the name of a property (`a.window`, `{ window: 1 }`), which is no reference to a global. */
const isPropertyName = (node: ts.Identifier): boolean =>
	(ts.isPropertyAccessExpression(node.parent) || ts.isPropertyAssignment(node.parent)) && node.parent.name === node;

/** The first browser global that the initial values of a variable statement use, outside of functions and classes. */
const browserGlobalIn = (statement: ts.VariableStatement): ts.Identifier | undefined => {
	let found: ts.Identifier | undefined;
	const visit = (node: ts.Node): void => {
		if (found || ts.isFunctionLike(node) || ts.isClassLike(node)) return;
		if (ts.isIdentifier(node) && BROWSER_GLOBALS.has(node.text) && !isPropertyName(node)) {
			found = node;
			return;
		}
		ts.forEachChild(node, visit);
	};
	statement.declarationList.declarations.forEach((declaration) => declaration.initializer && visit(declaration.initializer));
	return found;
};

const topLevelStatementsOf = (file: string, text: string): string[] => {
	const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
	const lineOf = (node: ts.Node): number => source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
	return source.statements.flatMap((statement) => {
		if (ts.isVariableStatement(statement)) {
			const global = browserGlobalIn(statement);
			return global ? [`${lineOf(global)}: ${global.text} in ${statement.getText(source).split('\n')[0]}`] : [];
		}
		return isDeclaration(statement) ? [] : [`${lineOf(statement)}: ${statement.getText(source).split('\n')[0]}`];
	});
};

const topLevelStatements = (file: string): string[] => topLevelStatementsOf(file, fs.readFileSync(file, 'utf8'));

describe('module side effects', () => {
	const files = sourceFiles(SRC).map((file) => path.relative(SRC, file).split(path.sep).join('/'));

	it('finds the source files', () => {
		expect(files.length).toBeGreaterThan(100);
	});

	it.each([
		['an expression statement', "customElements.define('kol-x', X);"],
		['a browser global in an initial value', "export const ready = window.addEventListener('load', init);"],
		['a global call in an initial value', 'const timer = setTimeout(init);'],
	])('reports %s', (_, code) => {
		expect(topLevelStatementsOf('probe.ts', code)).toHaveLength(1);
	});

	it.each([
		['declarations', "import { h } from '@stencil/core';\nexport const prop = createPropDefinition('x', 1, Number);\nexport class X {}"],
		['a browser global inside a function', "export const init = () => window.addEventListener('load', run);"],
		['a property named like a global', 'const config = { window: 1 };\nconst value = config.window;'],
	])('accepts %s', (_, code) => {
		expect(topLevelStatementsOf('probe.ts', code)).toEqual([]);
	});

	it('runs no statement at the top level of a module outside the allowed list', () => {
		const problems = files.filter((file) => !(file in ALLOWED)).flatMap((file) => topLevelStatements(path.join(SRC, file)).map((line) => `${file}:${line}`));
		expect(problems).toEqual([]);
	});

	it.each(Object.keys(ALLOWED))('still needs the exception for %s', (file) => {
		expect(topLevelStatements(path.join(SRC, file)).length).toBeGreaterThan(0);
	});
});
