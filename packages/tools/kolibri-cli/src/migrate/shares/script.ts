import fs from 'fs';
import path from 'path';
import ts from 'typescript';

import { FileExtension } from '../../types';
import { filterFilesByExt, MODIFIED_FILES } from './reuse';

export const SCRIPT_FILE_EXTENSIONS: FileExtension[] = ['cjs', 'cts', 'js', 'jsx', 'mjs', 'mts', 'ts', 'tsx'];

export type Edit = { start: number; end: number; text: string };

export function parseScript(file: string, content: string): ts.SourceFile {
	const kind = /\.tsx$/.test(file) ? ts.ScriptKind.TSX : /\.[cm]?ts$/.test(file) ? ts.ScriptKind.TS : ts.ScriptKind.JSX;
	return ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true, kind);
}

/**
 * Visits every script file that contains the keyword. The keyword spares parsing the files a task is not interested in.
 */
export function forEachScript(baseDir: string, keyword: string, callback: (source: ts.SourceFile, file: string) => void): void {
	filterFilesByExt(baseDir, SCRIPT_FILE_EXTENSIONS).forEach((file) => {
		const content = fs.readFileSync(file, 'utf8');
		if (content.includes(keyword)) {
			callback(parseScript(file, content), file);
		}
	});
}

/** Visits the node and all its descendants, parents first. */
export function visit(node: ts.Node, callback: (node: ts.Node) => void): void {
	callback(node);
	ts.forEachChild(node, (child) => visit(child, callback));
}

/** Comments of the file without the ones that document code (JSDoc). */
export function getComments(source: ts.SourceFile): { start: number; text: string }[] {
	const comments = new Map<number, string>();
	const visitTokens = (node: ts.Node): void => {
		const children = node.getChildren(source);
		if (children.length > 0) {
			children.forEach(visitTokens);
		} else if (node.kind !== ts.SyntaxKind.JsxText) {
			[...(ts.getLeadingCommentRanges(source.text, node.pos) ?? []), ...(ts.getTrailingCommentRanges(source.text, node.pos) ?? [])]
				.filter(({ end }) => end <= node.getStart(source))
				.forEach(({ end, pos }) => comments.set(pos, source.text.slice(pos, end)));
		}
	};
	visitTokens(source);
	return Array.from(comments, ([start, text]) => ({ start, text })).filter(({ text }) => !text.startsWith('/**'));
}

/** Writes the edits to the file. An edit within the range of another one is dropped. */
export function applyEdits(file: string, edits: Edit[]): void {
	if (edits.length === 0) {
		return;
	}
	let content = fs.readFileSync(file, 'utf8');
	let end = Infinity;
	edits
		.filter((edit) => !edits.some((other) => other.start <= edit.start && other.end >= edit.end && other.end - other.start > edit.end - edit.start))
		.sort((a, b) => b.start - a.start)
		.forEach((edit) => {
			if (edit.end <= end) {
				content = content.slice(0, edit.start) + edit.text + content.slice(edit.end);
				end = edit.start;
			}
		});
	MODIFIED_FILES.add(file);
	fs.writeFileSync(file, content);
}

/** Range of a node including the line break behind it. */
export function statementRange(node: ts.Node): { start: number; end: number } {
	const text = node.getSourceFile().text;
	const lineBreak = /^[ \t]*\r?\n/.exec(text.slice(node.getEnd()));
	return { start: node.getStart(), end: node.getEnd() + (lineBreak?.[0].length ?? 0) };
}

/** Named import specifiers of the module. */
export function getNamedImports(source: ts.SourceFile, isModule: (specifier: string) => boolean): ts.ImportSpecifier[] {
	return source.statements.flatMap((statement) =>
		ts.isImportDeclaration(statement) &&
		ts.isStringLiteral(statement.moduleSpecifier) &&
		isModule(statement.moduleSpecifier.text) &&
		statement.importClause?.namedBindings &&
		ts.isNamedImports(statement.importClause.namedBindings)
			? Array.from(statement.importClause.namedBindings.elements)
			: [],
	);
}

export const getImportedName = (specifier: ts.ImportSpecifier): string => (specifier.propertyName ?? specifier.name).text;

export function getPosition(node: ts.Node): string {
	const source = node.getSourceFile();
	return formatPosition(source.fileName, source.getLineAndCharacterOfPosition(node.getStart()).line + 1);
}

/**
 * Positions of the texts in script files that equal the value, e.g. the tag of a custom element that the code binds to an
 * alias or passes to `document.createElement`. Module names of imports and exports are left out.
 */
export function findStringLiterals(baseDir: string, value: string): string[] {
	const positions: string[] = [];
	forEachScript(baseDir, value, (source) => {
		visit(source, (node) => {
			if (
				(ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
				node.text === value &&
				!ts.isImportDeclaration(node.parent) &&
				!ts.isExportDeclaration(node.parent)
			) {
				positions.push(getPosition(node));
			}
		});
	});
	return positions;
}

export function formatPosition(file: string, line: number): string {
	return `${path.relative(process.cwd(), file).split(path.sep).join('/')}:${line}`;
}

/** All matches of the global expression within a line. */
export function findMatches(file: string, regExp: RegExp): { match: string; position: string }[] {
	return fs
		.readFileSync(file, 'utf8')
		.split('\n')
		.flatMap((line, index) => Array.from(line.matchAll(regExp), ([match]) => ({ match, position: formatPosition(file, index + 1) })));
}

/** Positions of all lines the expression matches. */
export function findLines(file: string, regExp: RegExp): string[] {
	return Array.from(new Set(findMatches(file, new RegExp(regExp, `${regExp.flags.replace('g', '')}g`)).map(({ position }) => position)));
}
