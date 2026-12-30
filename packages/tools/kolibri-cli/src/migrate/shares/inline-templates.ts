import fs from 'fs';
import ts from 'typescript';

import { filterFilesByExt } from './reuse';
import { applyEdits, Edit, parseScript, visit } from './script';

export type InlineTemplate = {
	/** Quotation mark around the template. */
	quotationMark: string;
	start: number;
	text: string;
};

const isComponentDecorator = (node: ts.Node): boolean =>
	ts.isDecorator(node) && ts.isCallExpression(node.expression) && node.expression.expression.getText() === 'Component';

/** Templates in the `@Component` decorators of Angular. */
export function getInlineTemplates(file: string, content: string): InlineTemplate[] {
	const templates: InlineTemplate[] = [];
	if (content.includes('<kol-')) {
		visit(parseScript(file, content), (node) => {
			if (
				ts.isPropertyAssignment(node) &&
				node.name.getText() === 'template' &&
				isComponentDecorator(node.parent.parent.parent) &&
				(ts.isStringLiteralLike(node.initializer) || ts.isTemplateExpression(node.initializer))
			) {
				const source = node.initializer.getText();
				templates.push({ quotationMark: source[0], start: node.initializer.getStart() + 1, text: source.slice(1, -1) });
			}
		});
	}
	return templates;
}

/** Moves the edits of a template to its position in the file. Edits that would end the string of the template are dropped. */
export function toFileEdits({ quotationMark, start }: InlineTemplate, edits: Edit[]): Edit[] {
	return edits.some(({ text }) => text.includes(quotationMark)) ? [] : edits.map((edit) => ({ ...edit, start: edit.start + start, end: edit.end + start }));
}

/** Rewrites every inline template of the project. */
export function replaceInlineTemplates(baseDir: string, replace: (template: string) => string): void {
	filterFilesByExt(baseDir, 'ts').forEach((file) => {
		const edits = getInlineTemplates(file, fs.readFileSync(file, 'utf8')).flatMap((template) => {
			const text = replace(template.text);
			return text === template.text ? [] : [{ start: template.start, end: template.start + template.text.length, text }];
		});
		applyEdits(file, edits);
	});
}
