import ts from 'typescript';

import { getBreakingChangesUrl } from '../../../shares/docs';
import { hasDependency, readProjectPackageJson } from '../../../shares/package-json';
import { reportPositions } from '../../../shares/reuse';
import {
	applyEdits,
	Edit,
	forEachScript,
	getImportedName,
	getNamedImports,
	getPosition,
	SCRIPT_FILE_EXTENSIONS,
	statementRange,
	visit,
} from '../../../shares/script';
import { AbstractTask } from '../../abstract-task';

const LOADER = 'defineCustomElements';
const LOADER_MODULE = /^@public-ui\/components\/(dist\/)?loader(\/|$)/;
const REACT_ADAPTERS = ['@public-ui/preact', '@public-ui/react', '@public-ui/react-legacy', '@public-ui/react-standalone', '@public-ui/react-v19'];
const REGISTER_FUNCTIONS = ['bootstrap', 'register'];
const TRANSFORM_OPTION = 'transformTagName';

/**
 * Removes the lazy loader from applications with a React adapter. The React components define their custom elements
 * themselves since KoliBri 5, and elements the loader defines do not receive their props.
 */
class RemoveReactLoaderTask extends AbstractTask {
	private constructor(identifier: string) {
		super(identifier, `Remove "${LOADER}" from the registration of React applications`, SCRIPT_FILE_EXTENSIONS, '^4', [], { appliesSinceMajor: 5 });
	}

	public static getInstance(): RemoveReactLoaderTask {
		const identifier = 'remove-react-loader';
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new RemoveReactLoaderTask(identifier));
		}
		return this.instances.get(identifier) as RemoveReactLoaderTask;
	}

	public run(baseDir: string): void {
		if (!this.usesReactAdapter()) {
			return;
		}
		forEachScript(baseDir, LOADER, (source, file) => {
			const loader = this.getLoaderImport(source);
			if (!loader) {
				return;
			}
			const name = loader.name.text;
			const edits: Edit[] = [];
			visit(source, (node) => {
				if (ts.isCallExpression(node) && REGISTER_FUNCTIONS.includes(node.expression.getText())) {
					edits.push(...this.removeFromRegistration(node, name));
				} else if (ts.isExpressionStatement(node) && this.isLoaderCall(node.expression, name)) {
					edits.push({ ...statementRange(node), text: '' });
				}
			});
			const isUsedElsewhere = this.getUsages(source, name).some((usage) => !edits.some(({ start, end }) => usage.getStart() >= start && usage.getEnd() <= end));
			if (!isUsedElsewhere) {
				edits.push(this.removeImport(loader));
			}
			applyEdits(file, edits);
		});
	}

	public report(baseDir: string): void {
		if (!this.usesReactAdapter()) {
			return;
		}
		const loaders: string[] = [];
		const elements: string[] = [];
		forEachScript(baseDir, LOADER, (source) => {
			const loader = this.getLoaderImport(source);
			if (loader) {
				loaders.push(...this.getUsages(source, loader.name.text).map(getPosition));
			}
		});
		forEachScript(baseDir, '<kol-', (source) => {
			visit(source, (node) => {
				if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && node.tagName.getText().startsWith('kol-')) {
					elements.push(getPosition(node));
				}
			});
		});
		reportPositions(`The React adapters register the components themselves. Remove "${LOADER}":`, loaders, getBreakingChangesUrl(5));
		reportPositions('Custom element tags are not registered without the loader. Replace them by the React components:', elements, getBreakingChangesUrl(5));
	}

	private usesReactAdapter(): boolean {
		const packageJson = readProjectPackageJson();
		return REACT_ADAPTERS.some((name) => hasDependency(packageJson, name));
	}

	private getLoaderImport(source: ts.SourceFile): ts.ImportSpecifier | undefined {
		return getNamedImports(source, (specifier) => LOADER_MODULE.test(specifier)).find((specifier) => getImportedName(specifier) === LOADER);
	}

	private getUsages(source: ts.SourceFile, name: string): ts.Identifier[] {
		const usages: ts.Identifier[] = [];
		visit(source, (node) => {
			if (ts.isIdentifier(node) && node.text === name && !ts.isImportSpecifier(node.parent)) {
				usages.push(node);
			}
		});
		return usages;
	}

	private removeImport(loader: ts.ImportSpecifier): Edit {
		const { elements } = loader.parent;
		const clause = loader.parent.parent;
		if (elements.length === 1 && !clause.name) {
			return { ...statementRange(clause.parent), text: '' };
		}
		const names = elements.filter((element) => element !== loader).map((element) => element.getText());
		return { start: loader.parent.getStart(), end: loader.parent.getEnd(), text: `{ ${names.join(', ')} }` };
	}

	private removeFromRegistration(call: ts.CallExpression, name: string): Edit[] {
		const [, loaders, options] = call.arguments;
		if (!loaders) {
			return [];
		}
		const removed: ts.Expression[] = [];
		let text = '[]';
		if (ts.isArrayLiteralExpression(loaders)) {
			removed.push(...loaders.elements.filter((element) => this.isLoader(element, name)));
			text = `[${loaders.elements
				.filter((element) => !removed.includes(element))
				.map((element) => element.getText())
				.join(', ')}]`;
		} else if (this.isLoader(loaders, name)) {
			removed.push(loaders);
		}
		if (removed.length === 0) {
			return [];
		}
		const transform = this.moveTransformOption(removed, options);
		return transform ? [{ start: loaders.getStart(), end: loaders.getEnd(), text: text + (options ? '' : transform.text) }, ...transform.edits] : [];
	}

	/**
	 * Moves the option of the loader to the options of the registration.
	 * @returns `undefined` if the options are no object literal, so the option would get lost.
	 */
	private moveTransformOption(loaders: ts.Expression[], options?: ts.Expression): { edits: Edit[]; text: string } | undefined {
		const transform = loaders.map((loader) => this.findProperty(loader)).find((property) => property !== undefined);
		if (!transform) {
			return { edits: [], text: '' };
		}
		if (!options) {
			return { edits: [], text: `, { ${transform.getText()} }` };
		}
		if (!ts.isObjectLiteralExpression(options)) {
			return undefined;
		}
		if (options.properties.some((property) => property.name?.getText() === TRANSFORM_OPTION)) {
			return { edits: [], text: '' };
		}
		const position = options.getStart() + 1;
		return { edits: [{ start: position, end: position, text: ` ${transform.getText()}, ` }], text: '' };
	}

	private findProperty(loader: ts.Expression): ts.ObjectLiteralElementLike | undefined {
		let result: ts.ObjectLiteralElementLike | undefined;
		visit(loader, (node) => {
			if (ts.isObjectLiteralExpression(node)) {
				result ??= node.properties.find((property) => property.name?.getText() === TRANSFORM_OPTION);
			}
		});
		return result;
	}

	/** The loader itself or a function that does nothing but call it. */
	private isLoader(expression: ts.Expression, name: string): boolean {
		if (ts.isIdentifier(expression)) {
			return expression.text === name;
		}
		if (!ts.isArrowFunction(expression) && !ts.isFunctionExpression(expression)) {
			return false;
		}
		if (!ts.isBlock(expression.body)) {
			return this.isLoaderCall(expression.body, name);
		}
		const { statements } = expression.body;
		return (
			statements.length === 1 &&
			(ts.isExpressionStatement(statements[0]) || ts.isReturnStatement(statements[0])) &&
			this.isLoaderCall(statements[0].expression, name)
		);
	}

	private isLoaderCall(expression: ts.Expression | undefined, name: string): boolean {
		if (!expression) {
			return false;
		}
		if (ts.isAwaitExpression(expression) || ts.isVoidExpression(expression) || ts.isParenthesizedExpression(expression)) {
			return this.isLoaderCall(expression.expression, name);
		}
		return ts.isCallExpression(expression) && ts.isIdentifier(expression.expression) && expression.expression.text === name;
	}
}

export const RemoveReactLoader = RemoveReactLoaderTask.getInstance();
