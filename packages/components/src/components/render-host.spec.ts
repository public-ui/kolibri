import fs from 'node:fs';
import path from 'node:path';
import * as ts from 'typescript';

/**
 * Pins the render contract of every Stencil component (ARC42 § Web Component Layer): `render()`
 * returns a bare `<Host>` with exactly one child, the component's functional component (`<…FC>`) or a
 * call of a render helper of the class or one of its base classes that returns it
 * (`{this.renderButtonFC()}`).
 *
 * `HOST_ATTRIBUTES` lists the documented exceptions that set an attribute on the host.
 * `kol-toast-container` and `kol-tooltip-wc` are deprecated and keep their own render.
 */
const HOST_ATTRIBUTES: Record<string, string[]> = {
	'select/component.tsx': ['class'],
	'table-stateful/component.tsx': ['class'],
	'tree/component.tsx': ['tabindex'],
};

const EXCLUDED = ['toaster/shadow.tsx', 'tooltip/component.tsx'];

const COMPONENTS = path.join(__dirname);
const SRC = path.join(COMPONENTS, '..');
const SCAN_ROOTS = [SRC, path.join(SRC, '../fc/src'), path.join(SRC, '../internals/src')];

const sourceFiles = (dir: string): string[] =>
	fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) return sourceFiles(full);
		return /\.tsx?$/.test(entry.name) && !/\.(spec|e2e)\.tsx?$/.test(entry.name) && !entry.name.endsWith('.d.ts') ? [full] : [];
	});

/** Every class declaration under `src` by name, to resolve the base classes of a component. */
const CLASSES = new Map<string, ts.ClassDeclaration[]>();
for (const entry of SCAN_ROOTS.flatMap((root) => sourceFiles(root))) {
	const text = fs.readFileSync(entry, 'utf8');
	if (!/\bclass\b/.test(text)) continue;
	const source = ts.createSourceFile(entry, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
	for (const cls of source.statements.filter(ts.isClassDeclaration)) {
		if (!cls.name) continue;
		const list = CLASSES.get(cls.name.text) ?? [];
		list.push(cls);
		CLASSES.set(cls.name.text, list);
	}
}

const componentFiles = (): string[] =>
	fs
		.readdirSync(COMPONENTS, { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.flatMap((entry) =>
			fs
				.readdirSync(path.join(COMPONENTS, entry.name))
				.filter((name) => /\.tsx$/.test(name) && !/\.spec\.tsx$/.test(name))
				.map((name) => `${entry.name}/${name}`),
		)
		.filter((file) => !EXCLUDED.includes(file) && fs.readFileSync(path.join(COMPONENTS, file), 'utf8').includes('@Component('));

const unwrap = (node: ts.Expression): ts.Expression => (ts.isParenthesizedExpression(node) ? unwrap(node.expression) : node);

const tagName = (node: ts.JsxElement | ts.JsxSelfClosingElement): string => (ts.isJsxElement(node) ? node.openingElement.tagName : node.tagName).getText();

const lastReturn = (method: ts.MethodDeclaration): ts.Expression | undefined => {
	const returned = method.body?.statements.filter(ts.isReturnStatement).pop()?.expression;
	return returned ? unwrap(returned) : undefined;
};

const isFcElement = (node: ts.Node | undefined): boolean =>
	node !== undefined && (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) && tagName(node).endsWith('FC');

/** The method `name` of the class or, if it does not declare it, of the nearest base class that does. */
const findMethod = (classes: ts.ClassDeclaration[] | undefined, name: string): ts.MethodDeclaration | undefined => {
	const own = (classes ?? [])
		.map((cls) => cls.members.find((member): member is ts.MethodDeclaration => ts.isMethodDeclaration(member) && member.name.getText() === name))
		.find(Boolean);
	if (own) return own;
	const bases = (classes ?? [])
		.map((cls) => cls.heritageClauses?.find((clause) => clause.token === ts.SyntaxKind.ExtendsKeyword)?.types[0]?.expression.getText())
		.filter((base): base is string => base !== undefined);
	const declarations = [...new Set(bases)].map((base) => CLASSES.get(base)).find((declarations) => declarations !== undefined);
	return declarations ? findMethod(declarations, name) : undefined;
};

const isFcChild = (cls: ts.ClassDeclaration, child: ts.JsxChild): boolean => {
	if (isFcElement(child)) return true;
	if (ts.isJsxExpression(child) && child.expression && ts.isCallExpression(child.expression)) {
		const callee = child.expression.expression;
		if (ts.isPropertyAccessExpression(callee) && callee.expression.kind === ts.SyntaxKind.ThisKeyword) {
			const helper = findMethod([cls], callee.name.text);
			return helper !== undefined && isFcElement(lastReturn(helper));
		}
	}
	return false;
};

const checkRender = (file: string): string[] => {
	const text = fs.readFileSync(path.join(COMPONENTS, file), 'utf8');
	const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
	const problems: string[] = [];
	const visit = (node: ts.Node): void => {
		if (ts.isClassDeclaration(node) && text.includes('@Component(')) {
			const render = node.members.find((member): member is ts.MethodDeclaration => ts.isMethodDeclaration(member) && member.name.getText() === 'render');
			const root = render ? lastReturn(render) : undefined;
			if (!root) {
				problems.push('render() returns nothing');
				return;
			}
			if (!(ts.isJsxElement(root) || ts.isJsxSelfClosingElement(root)) || tagName(root) !== 'Host') {
				problems.push('render() does not return <Host>');
				return;
			}
			const attributes = (ts.isJsxElement(root) ? root.openingElement : root).attributes.properties.map((attribute) => attribute.name?.getText() ?? '...');
			const allowed = HOST_ATTRIBUTES[file] ?? [];
			attributes.filter((name) => !allowed.includes(name)).forEach((name) => problems.push(`<Host> carries the undocumented attribute ${name}`));
			const children = ts.isJsxElement(root) ? root.children.filter((child) => !(ts.isJsxText(child) && child.containsOnlyTriviaWhiteSpaces)) : [];
			if (children.length !== 1 || !isFcChild(node, children[0])) {
				problems.push(`<Host> has ${children.length} children instead of exactly one functional component`);
			}
		}
		ts.forEachChild(node, visit);
	};
	visit(source);
	return problems;
};

describe('Stencil component render', () => {
	const files = componentFiles();

	it('finds the components', () => {
		expect(files.length).toBeGreaterThan(40);
	});

	it.each(files)('%s renders one functional component in a bare <Host>', (file) => {
		expect(checkRender(file)).toEqual([]);
	});
});
