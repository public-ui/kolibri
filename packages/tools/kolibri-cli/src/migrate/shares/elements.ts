import fs from 'fs';
import path from 'path';
import ts from 'typescript';

import { FileExtension } from '../../types';
import { toTagName } from './component-api';
import { getInlineTemplates } from './inline-templates';
import { filterFilesByExt } from './reuse';
import { forEachScript, formatPosition, getImportedName, getNamedImports, getPosition, visit } from './script';
import { getStaticText } from './tags';

export type KoliBriElement = {
	/** Whether further properties may be set outside of the markup, e.g. by a spread or a reference. */
	isOpen: boolean;
	/** Name of the element as written in the file. */
	name: string;
	position: string;
	/**
	 * Properties of KoliBri. The key is the name the element resolves to, in camel case if it is valid. A property from a
	 * spread has a position of its own. The value is only known if the code sets a literal.
	 */
	properties: { key: string; name: string; position?: string; value?: string }[];
	/** Tag name in kebab case. */
	tag: string;
};

/** Packages that export the components. Others, such as the `react-hook-form-adapter`, export components of their own. */
const JSX_ADAPTERS = /^@public-ui\/(preact|react(-legacy|-standalone|-v19)?|solid)(\/|$)/;

const TEMPLATE_EXTENSIONS: FileExtension[] = ['html', 'vue', 'xhtml'];
const TEMPLATE_COMMENT = /<!--[\s\S]*?-->/g;
const TEMPLATE_TAG = /<(kol-[a-z-]+|Kol[A-Z][A-Za-z]*)(?![\w-])((?:"[^"]*"|'[^']*'|[^"'>])*)>/g;
const TEMPLATE_ATTRIBUTE = /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
/** Placeholders of template engines, e.g. `{{ type }}`. */
const TEMPLATE_PLACEHOLDER = /[{}$%<]/;
/** Matches `_label` and its bindings in Angular (`[_label]`, `[attr._label]`) and Vue (`:_label`, `v-bind:_label`). */
const TEMPLATE_PROPERTY = /^(?:\[\(?(?:attr\.)?|:|v-bind:)?(_[a-zA-Z][\w-]*)/;

const toCamelCase = (name: string): string => name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());

const toElement = (name: string, position: string, properties: KoliBriElement['properties'], isOpen: boolean): KoliBriElement => ({
	isOpen,
	name,
	position,
	properties,
	tag: toTagName(name),
});

/** The object literal of an expression. A variable is resolved if the file declares its name only once. */
function getObjectLiteral(expression: ts.Expression): ts.ObjectLiteralExpression | undefined {
	if (ts.isAsExpression(expression) || ts.isParenthesizedExpression(expression) || ts.isSatisfiesExpression(expression)) {
		return getObjectLiteral(expression.expression);
	}
	if (ts.isIdentifier(expression)) {
		const declarations: (ts.BindingElement | ts.ParameterDeclaration | ts.VariableDeclaration)[] = [];
		visit(expression.getSourceFile(), (node) => {
			if ((ts.isBindingElement(node) || ts.isParameter(node) || ts.isVariableDeclaration(node)) && node.name.getText() === expression.text) {
				declarations.push(node);
			}
		});
		const [declaration] = declarations;
		const isObject = declarations.length === 1 && ts.isVariableDeclaration(declaration) && declaration.initializer && !ts.isIdentifier(declaration.initializer);
		return isObject ? getObjectLiteral(declaration.initializer as ts.Expression) : undefined;
	}
	return ts.isObjectLiteralExpression(expression) ? expression : undefined;
}

function getStaticValue(value?: ts.Expression): string | undefined {
	const expression = value && ts.isJsxExpression(value) ? value.expression : value;
	return expression && ts.isNumericLiteral(expression) ? expression.text : getStaticText(expression);
}

function getJsxElement(node: ts.JsxOpeningLikeElement, name: string): KoliBriElement {
	const { properties } = node.attributes;
	const attributes = properties
		.filter(ts.isJsxAttribute)
		.map((attribute) => ({ name: attribute.name.getText(), value: getStaticValue(attribute.initializer) }));
	const spreads = properties.filter(ts.isJsxSpreadAttribute);
	const spreadProperties = spreads.flatMap(({ expression }) =>
		(getObjectLiteral(expression)?.properties ?? []).flatMap((property) =>
			property.name && (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))
				? [
						{
							name: property.name.text,
							position: getPosition(property),
							value: ts.isPropertyAssignment(property) ? getStaticValue(property.initializer) : undefined,
						},
					]
				: [],
		),
	);
	const isOpen = spreads.length > 0 || (name.startsWith('kol-') && attributes.some((attribute) => attribute.name === 'ref'));
	return toElement(
		name,
		getPosition(node),
		[...attributes, ...spreadProperties]
			.filter((property) => property.name.startsWith('_'))
			// The adapters accept the properties in camel case only, the custom elements take the attributes, too.
			.map((property) => ({ ...property, key: name.startsWith('kol-') ? toCamelCase(property.name) : property.name })),
		isOpen,
	);
}

/** Number of line breaks in front of the position. */
const getLine = (content: string, position: number): number => content.slice(0, position).split('\n').length - 1;

function getTemplateElements(file: string, template: string, firstLine = 1): KoliBriElement[] {
	const content = template.replace(TEMPLATE_COMMENT, (comment) => comment.replace(/[^\n]/g, ' '));
	return Array.from(content.matchAll(TEMPLATE_TAG), ({ 1: name, 2: attributes, index }) => {
		const matches = Array.from(attributes.matchAll(TEMPLATE_ATTRIBUTE));
		return toElement(
			name,
			formatPosition(file, firstLine + getLine(content, index)),
			matches.flatMap(([, attribute, double, single, unquoted]) => {
				const property = TEMPLATE_PROPERTY.exec(attribute)?.[1];
				const value = double ?? single ?? unquoted;
				const isStatic = property === attribute && value !== undefined && !TEMPLATE_PLACEHOLDER.test(value);
				return property ? [{ key: toCamelCase(property), name: property, value: isStatic ? value : undefined }] : [];
			}),
			matches.some(([, attribute]) => /^(v-bind|ref|#.+)$/.test(attribute)),
		);
	});
}

/** Finds the KoliBri components in JSX, HTML and Vue files and in the inline templates of Angular. */
export function findKoliBriElements(baseDir: string): KoliBriElement[] {
	const elements: KoliBriElement[] = [];
	forEachScript(baseDir, '@public-ui/', (source) => {
		const components = new Map(
			getNamedImports(source, (name) => JSX_ADAPTERS.test(name)).map((specifier) => [specifier.name.text, getImportedName(specifier)]),
		);
		visit(source, (node) => {
			const name = ts.isJsxOpeningLikeElement(node) ? components.get(node.tagName.getText()) : undefined;
			if (name && /^Kol[A-Z]/.test(name)) {
				elements.push(getJsxElement(node as ts.JsxOpeningLikeElement, name));
			}
		});
	});
	forEachScript(baseDir, '<kol-', (source) => {
		visit(source, (node) => {
			if (ts.isJsxOpeningLikeElement(node) && node.tagName.getText().startsWith('kol-')) {
				elements.push(getJsxElement(node, node.tagName.getText()));
			}
		});
	});
	const getFiles = (extensions: FileExtension[]) => filterFilesByExt(path.resolve(process.cwd(), baseDir), extensions);
	const inlineElements = getFiles(['ts']).flatMap((file) => {
		const content = fs.readFileSync(file, 'utf8');
		return getInlineTemplates(file, content).flatMap(({ start, text }) => getTemplateElements(file, text, 1 + getLine(content, start)));
	});
	return elements.concat(
		getFiles(TEMPLATE_EXTENSIONS).flatMap((file) => getTemplateElements(file, fs.readFileSync(file, 'utf8'))),
		inlineElements,
	);
}
