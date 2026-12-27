/** Comments, scripts and styles, whose content is no markup, or a tag. */
const TOKEN = /<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1\s*>|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^"'>])*)>/g;
const VOID_ELEMENTS = ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'];

export type Child = {
	/** Source of the attributes. */
	attributes: string;
	attributesStart: number;
};

/** Finds the direct children of the tag in an HTML template. */
export function findChildren(content: string, tag: string): Child[] {
	const children: Child[] = [];
	const parents: string[] = [];
	for (const { 0: match, 2: slash, 3: name, 4: attributes, index } of content.matchAll(TOKEN)) {
		if (name === undefined) {
			continue;
		}
		if (slash) {
			// Elements without a closing tag, such as `<li>`, end with their parent.
			const position = parents.lastIndexOf(name);
			parents.splice(position < 0 ? parents.length : position);
			continue;
		}
		if (parents.at(-1) === tag) {
			children.push({ attributes, attributesStart: index + match.length - 1 - attributes.length });
		}
		if (!attributes.endsWith('/') && !VOID_ELEMENTS.includes(name)) {
			parents.push(name);
		}
	}
	return children;
}
