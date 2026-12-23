import fs from 'fs';
import path from 'path';
import ts from 'typescript';

import { COMPONENT_FILE_EXTENSIONS, CUSTOM_ELEMENT_FILE_EXTENSIONS, FileExtension, MARKUP_EXTENSIONS } from '../../types';
import { filterFilesByExt, kebabToCamelCase, kebabToCapitalCase } from './reuse';
import { applyEdits, Edit, parseScript, visit } from './script';

export type TagAttribute = {
	end: number;
	/** Whether the value is an expression of a Vue binding. */
	isBinding: boolean;
	/** Name without the prefix of a Vue binding. */
	name: string;
	nameStart: number;
	start: number;
	/** Value if it is known without running the code, booleans as `true` and `false`. */
	text?: string;
	/** Source of the value without quotation marks and braces. Missing for an attribute without a value. */
	value?: string;
};

export type Tag = {
	attributes: TagAttribute[];
	/** Position behind the last attribute or, without attributes, behind the name. */
	attributesEnd: number;
	/** Source between the opening and the closing tag. */
	content: string;
	/** End of the element, including the closing tag. */
	end: number;
	/** Whether further properties are set by a spread or `v-bind`. */
	hasSpread: boolean;
	/** Whether it is a component of an adapter (`KolButton`) instead of a custom element (`kol-button`). */
	isComponent: boolean;
	/** Element of a JSX file. Missing in templates (HTML, Vue). */
	jsx?: ts.JsxElement | ts.JsxSelfClosingElement;
	/** Name as written in the file. */
	name: string;
	start: number;
};

const JSX_EXTENSIONS = ['.jsx', '.tsx'];
const REMOVED_PREFIX = 'data-removed-';
/** Attributes of an opening tag. A `>` within quotation marks does not end the tag. */
const TEMPLATE_ATTRIBUTES = `(?:"[^"]*"|'[^']*'|[^"'>])*`;
const TEMPLATE_ATTRIBUTE = /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
const VUE_BINDING = /^(?::|v-bind:)/;

/** Name of the property in the notation of the tag. */
export function getAttributeName({ isComponent }: Tag, property: string): string {
	if (!isComponent) {
		return property;
	}
	return property.startsWith(REMOVED_PREFIX) ? `${REMOVED_PREFIX}${kebabToCamelCase(property.slice(REMOVED_PREFIX.length))}` : kebabToCamelCase(property);
}

/** Attributes of the property in kebab case. */
export function findAttributes(tag: Tag, property: string): TagAttribute[] {
	return tag.attributes.filter(({ name }) => name === getAttributeName(tag, property));
}

export function findAttribute(tag: Tag, property: string): TagAttribute | undefined {
	return findAttributes(tag, property)[0];
}

/** Whether the label is missing or activates the expert slot. */
export const isEmptyLabel = (label: TagAttribute | undefined): boolean => label === undefined || label.text === '' || label.text === 'false';

/** Removes the attribute and the white space in front of it. */
export const removeAttribute = ({ end, start }: TagAttribute): Edit => ({ start, end, text: '' });

export const renameAttribute = ({ name, nameStart }: TagAttribute, newName: string): Edit => ({
	start: nameStart,
	end: nameStart + name.length,
	text: newName,
});

/** Replaces the attribute, but keeps the white space and the prefix of a Vue binding in front of it. */
export const replaceAttribute = ({ end, nameStart }: TagAttribute, text: string): Edit => ({ start: nameStart, end, text });

function getStaticText(value: ts.Expression | undefined): string | undefined {
	if (value === undefined) {
		return undefined;
	}
	if (ts.isJsxExpression(value)) {
		return getStaticText(value.expression);
	}
	if (value.kind === ts.SyntaxKind.TrueKeyword || value.kind === ts.SyntaxKind.FalseKeyword) {
		return value.getText();
	}
	return ts.isStringLiteralLike(value) ? value.text : undefined;
}

function getJsxAttribute(attribute: ts.JsxAttribute): TagAttribute {
	const { initializer } = attribute;
	return {
		end: attribute.getEnd(),
		isBinding: false,
		name: attribute.name.getText(),
		nameStart: attribute.getStart(),
		start: attribute.getFullStart(),
		text: getStaticText(initializer),
		value: initializer && (ts.isJsxExpression(initializer) ? initializer.expression?.getText() : initializer.getText().slice(1, -1)),
	};
}

function getJsxTags(file: string, content: string, name: string, isComponent: boolean): Tag[] {
	const tags: Tag[] = [];
	visit(parseScript(file, content), (node) => {
		if (!ts.isJsxElement(node) && !ts.isJsxSelfClosingElement(node)) {
			return;
		}
		const opening = ts.isJsxElement(node) ? node.openingElement : node;
		if (opening.tagName.getText() === name) {
			const { properties } = opening.attributes;
			tags.push({
				attributes: properties.filter(ts.isJsxAttribute).map(getJsxAttribute),
				attributesEnd: properties.at(-1)?.getEnd() ?? opening.typeArguments?.end ?? opening.tagName.getEnd(),
				content: ts.isJsxElement(node) ? content.slice(opening.getEnd(), node.closingElement.getStart()) : '',
				end: node.getEnd(),
				hasSpread: properties.some(ts.isJsxSpreadAttribute),
				isComponent,
				jsx: node,
				name,
				start: node.getStart(),
			});
		}
	});
	return tags;
}

function getTemplateAttributes(attributes: string, offset: number): TagAttribute[] {
	return Array.from(attributes.matchAll(TEMPLATE_ATTRIBUTE), ({ 0: match, 1: fullName, 2: double, 3: single, 4: unquoted, index }) => {
		const name = fullName.replace(VUE_BINDING, '');
		const isBinding = name !== fullName;
		const value = double ?? single ?? unquoted;
		const whiteSpace = /\s*$/.exec(attributes.slice(0, index))?.[0].length ?? 0;
		return {
			end: offset + index + match.length,
			isBinding,
			name,
			nameStart: offset + index + fullName.length - name.length,
			start: offset + index - whiteSpace,
			text: isBinding ? undefined : value,
			value,
		};
	});
}

function getTemplateTags(content: string, name: string, isComponent: boolean): Tag[] {
	return Array.from(content.matchAll(new RegExp(`<${name}(?![\\w-])(${TEMPLATE_ATTRIBUTES})>`, 'g')), ({ 0: match, 1: rawAttributes, index }) => {
		const isSelfClosing = rawAttributes.endsWith('/');
		const attributes = getTemplateAttributes(isSelfClosing ? rawAttributes.slice(0, -1) : rawAttributes, index + 1 + name.length);
		const contentStart = index + match.length;
		const closing = isSelfClosing ? null : new RegExp(`</${name}\\s*>`).exec(content.slice(contentStart));
		return {
			attributes,
			attributesEnd: attributes.at(-1)?.end ?? index + 1 + name.length,
			content: closing ? content.slice(contentStart, contentStart + closing.index) : '',
			end: closing ? contentStart + closing.index + closing[0].length : contentStart,
			hasSpread: /(?:^|\s)v-bind\s*=/.test(rawAttributes),
			isComponent,
			name,
			start: index,
		};
	});
}

function getTags(file: string, content: string, name: string, isComponent: boolean): Tag[] {
	if (!content.includes(`<${name}`)) {
		return [];
	}
	return JSX_EXTENSIONS.includes(path.extname(file)) ? getJsxTags(file, content, name, isComponent) : getTemplateTags(content, name, isComponent);
}

/**
 * Applies the edits to every usage of the tag in JSX, HTML and Vue files, as a component as well as a custom element.
 * @returns The number of modified files
 */
export function editTags(baseDir: string, tag: string, getEdits: (tag: Tag) => Edit[]): number {
	return filterFilesByExt(baseDir, MARKUP_EXTENSIONS).filter((file) => {
		const content = fs.readFileSync(file, 'utf8');
		const hasExtension = (extensions: FileExtension[]) => extensions.some((extension) => path.extname(file) === `.${extension}`);
		const edits = [
			...(hasExtension(COMPONENT_FILE_EXTENSIONS) ? getTags(file, content, kebabToCapitalCase(tag), true) : []),
			...(hasExtension(CUSTOM_ELEMENT_FILE_EXTENSIONS) ? getTags(file, content, tag, false) : []),
		].flatMap(getEdits);
		applyEdits(file, edits);
		return edits.length > 0;
	}).length;
}
