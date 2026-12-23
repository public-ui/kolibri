import ts from 'typescript';

import { getBreakingChangesUrl } from '../../../shares/docs';
import { reportPositions } from '../../../shares/reuse';
import { applyEdits, Edit, forEachScript, getPosition, SCRIPT_FILE_EXTENSIONS, visit } from '../../../shares/script';
import { AbstractTask } from '../../abstract-task';

type JsxTag = ts.JsxOpeningElement | ts.JsxSelfClosingElement;

/**
 * `kol-select` without `_multiple` takes and returns a single value instead of a list since KoliBri 3.
 */
class SelectSingleValueTask extends AbstractTask {
	private constructor(identifier: string) {
		super(identifier, 'Replace the list in "_value" of a "kol-select" without "_multiple" by a single value', SCRIPT_FILE_EXTENSIONS, '<3', [], {
			appliesSinceMajor: 3,
		});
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
			const edits: Edit[] = [];
			this.visitSingleSelects(source, (tag) => {
				const value = this.getExpression(this.getAttribute(tag, '_value'));
				if (value && ts.isArrayLiteralExpression(value) && value.elements.length === 1 && !ts.isSpreadElement(value.elements[0])) {
					edits.push({ start: value.getStart(), end: value.getEnd(), text: value.elements[0].getText() });
				}
			});
			applyEdits(file, edits);
		});
	}

	public report(baseDir: string): void {
		const callbacks: string[] = [];
		const lists: string[] = [];
		forEachScript(baseDir, 'KolSelect', (source) => {
			this.visitSingleSelects(source, (tag) => {
				const on = this.getAttribute(tag, '_on');
				if (on) {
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

	private visitSingleSelects(source: ts.SourceFile, callback: (tag: JsxTag) => void): void {
		visit(source, (node) => {
			if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && node.tagName.getText() === 'KolSelect') {
				const multiple = this.getAttribute(node, '_multiple');
				const isSingle = !multiple || this.getExpression(multiple)?.kind === ts.SyntaxKind.FalseKeyword;
				if (isSingle) {
					callback(node);
				}
			}
		});
	}

	private getAttribute(tag: JsxTag, name: string): ts.JsxAttribute | undefined {
		return tag.attributes.properties.find((attribute): attribute is ts.JsxAttribute => ts.isJsxAttribute(attribute) && attribute.name.getText() === name);
	}

	private getExpression(attribute?: ts.JsxAttribute): ts.Expression | undefined {
		return attribute?.initializer && ts.isJsxExpression(attribute.initializer) ? attribute.initializer.expression : undefined;
	}
}

export const SelectSingleValue = SelectSingleValueTask.getInstance();
