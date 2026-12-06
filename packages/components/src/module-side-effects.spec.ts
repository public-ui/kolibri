import fs from 'node:fs';
import path from 'node:path';
import * as ts from 'typescript';

/**
 * `package.json` declares the modules of this package free of side effects, also those of the Stencil
 * collection (`dist/collection`), which other Stencil projects compile file by file. A bundler drops a module
 * whose exports are unused, together with every statement at its top level. So the top level of a source file
 * may only declare (imports, exports, functions, classes, types, enums, variables). The statements below run on
 * import anyway; each only changes state of its own module or logs a hint, so dropping them with an unused module
 * changes nothing. A new statement at the top level belongs into a function that is called where it is needed
 * (for global setup: `global/script.ts`) or, after checking that dropping it is harmless, into this list.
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

const topLevelStatements = (file: string): string[] => {
	const source = ts.createSourceFile(
		file,
		fs.readFileSync(file, 'utf8'),
		ts.ScriptTarget.Latest,
		true,
		file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
	);
	return source.statements
		.filter((statement) => !isDeclaration(statement))
		.map((statement) => `${source.getLineAndCharacterOfPosition(statement.getStart(source)).line + 1}: ${statement.getText(source).split('\n')[0]}`);
};

describe('module side effects', () => {
	const files = sourceFiles(SRC).map((file) => path.relative(SRC, file).split(path.sep).join('/'));

	it('finds the source files', () => {
		expect(files.length).toBeGreaterThan(100);
	});

	it('runs no statement at the top level of a module outside the allowed list', () => {
		const problems = files.filter((file) => !(file in ALLOWED)).flatMap((file) => topLevelStatements(path.join(SRC, file)).map((line) => `${file}:${line}`));
		expect(problems).toEqual([]);
	});

	it.each(Object.keys(ALLOWED))('still needs the exception for %s', (file) => {
		expect(topLevelStatements(path.join(SRC, file)).length).toBeGreaterThan(0);
	});
});
