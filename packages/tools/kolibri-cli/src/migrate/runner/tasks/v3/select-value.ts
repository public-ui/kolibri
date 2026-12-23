import ts from 'typescript';

import { getBreakingChangesUrl } from '../../../shares/docs';
import { reportPositions } from '../../../shares/reuse';
import { applyEdits, Edit, forEachScript, getPosition, SCRIPT_FILE_EXTENSIONS, visit } from '../../../shares/script';
import { AbstractTask } from '../../abstract-task';

type Callback = ts.ArrowFunction | ts.FunctionDeclaration | ts.FunctionExpression | ts.MethodDeclaration;
type JsxTag = ts.JsxOpeningElement | ts.JsxSelfClosingElement;

/**
 * `kol-select` without `_multiple` takes and returns a single value instead of a list since KoliBri 3.
 * The task unwraps the list in `_value` and the casts of the value in the callbacks to a list with one element.
 */
class SelectSingleValueTask extends AbstractTask {
	private constructor(identifier: string) {
		super(
			identifier,
			'Replace the lists in "_value" and in the callbacks of a "kol-select" without "_multiple" by a single value',
			SCRIPT_FILE_EXTENSIONS,
			'<3',
			[],
			{
				appliesSinceMajor: 3,
			},
		);
	}

	public static getInstance(): SelectSingleValueTask {
		const identifier = 'kol-select-single-value';
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new SelectSingleValueTask(identifier));
		}
		return this.instances.get(identifier) as SelectSingleValueTask;
	}

	public run(baseDir: string): void {
		forEachScript(baseDir, 'KolSelect', (source, file) => {
			const callbacks = new Set<Callback>();
			const edits: Edit[] = [];
			const shared = this.getCallbacksOfMultipleSelects(source);
			this.visitSingleSelects(source, (tag) => {
				const value = this.getExpression(this.getAttribute(tag, '_value'));
				if (value && ts.isArrayLiteralExpression(value) && value.elements.length === 1 && !ts.isSpreadElement(value.elements[0])) {
					edits.push({ start: value.getStart(), end: value.getEnd(), text: value.elements[0].getText() });
				}
				this.getCallbacks(tag)
					?.filter((callback) => !shared.has(callback))
					.forEach((callback) => callbacks.add(callback));
			});
			callbacks.forEach((callback) => edits.push(...this.unwrapValueCasts(callback)));
			applyEdits(file, edits);
		});
	}

	public report(baseDir: string): void {
		const callbacks: string[] = [];
		const lists: string[] = [];
		forEachScript(baseDir, 'KolSelect', (source) => {
			const shared = this.getCallbacksOfMultipleSelects(source);
			this.visitSingleSelects(source, (tag) => {
				const on = this.getAttribute(tag, '_on');
				if (on && !this.getCallbacks(tag)?.every((callback) => !shared.has(callback) && this.receivesSingleValue(callback))) {
					callbacks.push(getPosition(on));
				}
				const value = this.getAttribute(tag, '_value');
				const expression = this.getExpression(value);
				if (value && ((expression && ts.isArrayLiteralExpression(expression)) || (value.initializer && /^["']\s*\[/.test(value.initializer.getText())))) {
					lists.push(getPosition(value));
				}
			});
		});
		reportPositions('"kol-select" without "_multiple" takes a single "_value". Replace the lists:', lists, getBreakingChangesUrl(3));
		reportPositions(
			'The callbacks of "kol-select" without "_multiple" receive a single value instead of a list, and "getValue()" returns one. Check the callbacks:',
			callbacks,
			getBreakingChangesUrl(3),
		);
	}

	/** Functions of the `_on` object, or nothing if the object or one of its functions is not defined in the file. */
	private getCallbacks(tag: JsxTag): Callback[] | undefined {
		const on = this.getExpression(this.getAttribute(tag, '_on'));
		if (!on || !ts.isObjectLiteralExpression(on)) {
			return undefined;
		}
		const callbacks: Callback[] = [];
		for (const property of on.properties) {
			const callback = ts.isMethodDeclaration(property)
				? property
				: ts.isPropertyAssignment(property)
					? this.resolveCallback(tag, property.initializer)
					: ts.isShorthandPropertyAssignment(property)
						? this.resolveCallback(tag, property.name)
						: undefined;
			if (!callback) {
				return undefined;
			}
			callbacks.push(callback);
		}
		return callbacks;
	}

	/** Functions of the `_on` objects of the `kol-select` elements with `_multiple`, which receive a list. */
	private getCallbacksOfMultipleSelects(source: ts.SourceFile): Set<Callback> {
		const callbacks = new Set<Callback>();
		visit(source, (node) => {
			if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && node.tagName.getText() === 'KolSelect' && !this.isSingle(node)) {
				this.getCallbacks(node)?.forEach((callback) => callbacks.add(callback));
			}
		});
		return callbacks;
	}

	/** The function itself, or the function a name refers to in the nearest enclosing scope of the tag. */
	private resolveCallback(tag: JsxTag, expression: ts.Expression): Callback | undefined {
		if (ts.isArrowFunction(expression) || ts.isFunctionExpression(expression)) {
			return expression;
		}
		if (!ts.isIdentifier(expression)) {
			return undefined;
		}
		for (let scope: ts.Node | undefined = tag; scope; scope = scope.parent) {
			if (ts.isBlock(scope) || ts.isModuleBlock(scope) || ts.isSourceFile(scope)) {
				for (const statement of scope.statements) {
					if (ts.isFunctionDeclaration(statement) && statement.name?.text === expression.text) {
						return statement;
					}
					if (ts.isVariableStatement(statement)) {
						const declaration = statement.declarationList.declarations.find(
							(declaration) => ts.isIdentifier(declaration.name) && declaration.name.text === expression.text,
						);
						if (declaration) {
							return declaration.initializer && (ts.isArrowFunction(declaration.initializer) || ts.isFunctionExpression(declaration.initializer))
								? declaration.initializer
								: undefined;
						}
					}
				}
			}
		}
		return undefined;
	}

	/** Name of the parameter behind the event, which receives the value. */
	private getValueName(callback: Callback): string | undefined {
		const parameter = callback.parameters[1];
		return parameter && ts.isIdentifier(parameter.name) ? parameter.name.text : undefined;
	}

	/** Element type of a cast of the value to a list with one element, e.g. `string` in `value as [string]`. */
	private getListCastType(expression: ts.Expression, name: string): ts.TypeNode | undefined {
		const cast = ts.isParenthesizedExpression(expression) ? expression.expression : expression;
		if (
			ts.isAsExpression(cast) &&
			ts.isIdentifier(cast.expression) &&
			cast.expression.text === name &&
			ts.isTupleTypeNode(cast.type) &&
			cast.type.elements.length === 1
		) {
			const [type] = cast.type.elements;
			return ts.isNamedTupleMember(type) || ts.isOptionalTypeNode(type) || ts.isRestTypeNode(type) ? undefined : type;
		}
		return undefined;
	}

	/**
	 * Replaces `(value as [T])[0]` by `value as T` and `const [item] = value as [T]` by `const item = value as T`.
	 */
	private unwrapValueCasts(callback: Callback): Edit[] {
		const edits: Edit[] = [];
		const name = this.getValueName(callback);
		if (!name || !callback.body) {
			return edits;
		}
		visit(callback.body, (node) => {
			if (ts.isElementAccessExpression(node) && ts.isNumericLiteral(node.argumentExpression) && node.argumentExpression.text === '0') {
				const type = this.getListCastType(node.expression, name);
				if (type) {
					const text = `${name} as ${type.getText()}`;
					edits.push({ start: node.getStart(), end: node.getEnd(), text: this.needsParentheses(node) ? `(${text})` : text });
				}
			} else if (ts.isVariableDeclaration(node) && !node.type && node.initializer && ts.isArrayBindingPattern(node.name) && node.name.elements.length === 1) {
				const [element] = node.name.elements;
				const type = this.getListCastType(node.initializer, name);
				if (type && ts.isBindingElement(element) && !element.dotDotDotToken && !element.initializer && ts.isIdentifier(element.name)) {
					edits.push({ start: node.getStart(), end: node.getEnd(), text: `${element.name.text} = ${name} as ${type.getText()}` });
				}
			}
		});
		return edits;
	}

	/** Whether the callback uses the value only as a single value, i.e. without a parameter for it or in casts to a type other than a list. */
	private receivesSingleValue(callback: Callback): boolean {
		if (callback.parameters.length < 2) {
			return true;
		}
		const name = this.getValueName(callback);
		if (!name || !callback.body) {
			return false;
		}
		let single = true;
		visit(callback.body, (node) => {
			if (
				ts.isIdentifier(node) &&
				node.text === name &&
				!((ts.isPropertyAccessExpression(node.parent) || ts.isPropertyAssignment(node.parent)) && node.parent.name === node) &&
				!(ts.isAsExpression(node.parent) && !ts.isArrayTypeNode(node.parent.type) && !ts.isTupleTypeNode(node.parent.type))
			) {
				single = false;
			}
		});
		return single;
	}

	/** Whether the cast replacing the node needs parentheses, because the node is part of a larger expression. */
	private needsParentheses(node: ts.Expression): boolean {
		const parent = node.parent;
		return !(
			((ts.isCallExpression(parent) || ts.isNewExpression(parent)) && parent.arguments?.includes(node)) ||
			((ts.isArrowFunction(parent) || ts.isPropertyAssignment(parent) || ts.isVariableDeclaration(parent)) &&
				(ts.isArrowFunction(parent) ? parent.body : parent.initializer) === node) ||
			ts.isArrayLiteralExpression(parent) ||
			ts.isJsxExpression(parent) ||
			ts.isParenthesizedExpression(parent) ||
			ts.isReturnStatement(parent)
		);
	}

	private visitSingleSelects(source: ts.SourceFile, callback: (tag: JsxTag) => void): void {
		visit(source, (node) => {
			if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && node.tagName.getText() === 'KolSelect' && this.isSingle(node)) {
				callback(node);
			}
		});
	}

	private isSingle(tag: JsxTag): boolean {
		const multiple = this.getAttribute(tag, '_multiple');
		return !multiple || this.getExpression(multiple)?.kind === ts.SyntaxKind.FalseKeyword;
	}

	private getAttribute(tag: JsxTag, name: string): ts.JsxAttribute | undefined {
		return tag.attributes.properties.find((attribute): attribute is ts.JsxAttribute => ts.isJsxAttribute(attribute) && attribute.name.getText() === name);
	}

	private getExpression(attribute?: ts.JsxAttribute): ts.Expression | undefined {
		return attribute?.initializer && ts.isJsxExpression(attribute.initializer) ? attribute.initializer.expression : undefined;
	}
}

export const SelectSingleValue = SelectSingleValueTask.getInstance();
