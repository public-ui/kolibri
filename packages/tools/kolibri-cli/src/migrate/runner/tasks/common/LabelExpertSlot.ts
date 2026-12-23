import ts from 'typescript';

import { MARKUP_EXTENSIONS } from '../../../../types';
import { isPropertyKebabCaseRegExp, isTagKebabCaseRegExp, logAndCreateError } from '../../../shares/reuse';
import { Edit, visit } from '../../../shares/script';
import { editTags, findAttribute, getAttributeName, isEmptyLabel, removeAttribute, Tag } from '../../../shares/tags';
import { AbstractTask, TaskOptions } from '../../abstract-task';

const collapseWhiteSpace = (text: string): string => text.replace(/\s+/g, ' ');

function containsJsx(node: ts.Node): boolean {
	let result = false;
	visit(node, (child) => {
		result ||= ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child) || ts.isJsxFragment(child);
	});
	return result;
}

/** Value of the attribute for the text within the tag. Missing if there is no text or if it contains markup. */
function getInnerText({ content, jsx }: Tag): string | undefined {
	if (jsx === undefined) {
		// An interpolation of a template is no valid value of an attribute.
		return content.trim() === '' || /<|{{/.test(content) ? undefined : `"${collapseWhiteSpace(content).trim().replace(/"/g, '&quot;')}"`;
	}
	if (ts.isJsxSelfClosingElement(jsx) || jsx.children.some(containsJsx)) {
		return undefined;
	}
	const text = jsx.children
		.map((child) => {
			if (ts.isJsxText(child)) {
				return collapseWhiteSpace(child.text).replace(/[\\`]/g, '\\$&');
			}
			return ts.isJsxExpression(child) && child.expression ? `\${${child.expression.getText()}}` : '';
		})
		.join('')
		.trim();
	return text === '' ? undefined : `{\`${text}\`}`;
}

export class LabelExpertSlot extends AbstractTask {
	private constructor(
		identifier: string,
		private readonly tag: string,
		private readonly property: string,
		versionRange: string,
		dependentTasks: AbstractTask[],
		options: TaskOptions,
	) {
		super(identifier, `Move innerText of "${tag}" component to property "${property}"`, MARKUP_EXTENSIONS, versionRange, dependentTasks, options);

		if (!isTagKebabCaseRegExp.test(tag)) {
			throw logAndCreateError(`Tag "${tag}" is not in kebab case.`);
		}
		if (!isPropertyKebabCaseRegExp.test(property)) {
			throw logAndCreateError(`Property "${property}" is not in kebab case.`);
		}
	}

	public static getInstance(
		tag: string,
		property: string,
		versionRange: string,
		dependentTasks: AbstractTask[] = [],
		options: TaskOptions = {},
	): LabelExpertSlot {
		const identifier = `${tag}-move-innerText-to-property-${property}`;
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new LabelExpertSlot(identifier, tag, property, versionRange, dependentTasks, options));
		}
		return this.instances.get(identifier) as LabelExpertSlot;
	}

	public run(baseDir: string): void {
		editTags(baseDir, this.tag, (tag) => this.getEdits(tag));
	}

	private getEdits(tag: Tag): Edit[] {
		const label = findAttribute(tag, this.property);
		const name = getAttributeName(tag, this.property);
		const innerText = getInnerText(tag);
		if (innerText !== undefined && isEmptyLabel(label)) {
			const closing = tag.isComponent ? ' />' : `></${tag.name}>`;
			return [...(label ? [removeAttribute(label)] : []), { start: tag.attributesEnd, end: tag.end, text: ` ${name}=${innerText}${closing}` }];
		}
		// The empty label activates the expert slot. A spread may already set the label.
		return label || tag.hasSpread ? [] : [{ start: tag.attributesEnd, end: tag.attributesEnd, text: ` ${name}=""` }];
	}
}
