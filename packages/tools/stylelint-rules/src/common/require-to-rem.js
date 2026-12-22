import stylelint from 'stylelint';

const ruleName = 'kolibri/common-require-to-rem';

// Lengths that must not grow with the font size: they shape borders, outlines and shadows, where a
// growing value distorts the drawing instead of improving readability.
const DEFAULT_IGNORED_PROPERTIES = [
	'border',
	'border-bottom',
	'border-bottom-left-radius',
	'border-bottom-right-radius',
	'border-bottom-width',
	'border-left',
	'border-left-width',
	'border-radius',
	'border-right',
	'border-right-width',
	'border-top',
	'border-top-left-radius',
	'border-top-right-radius',
	'border-top-width',
	'border-width',
	'box-shadow',
	'outline',
	'outline-offset',
	'outline-width',
];

const messages = stylelint.utils.ruleMessages(ruleName, {
	expected: (property, value) =>
		`Expected "to-rem()" instead of a raw "px"/"rem" length in "${property}: ${value}", so the length follows "--kolibri-root-font-size".`,
});

const meta = {
	url: 'https://github.com/public-ui/kolibri/blob/develop/docs/STYLELINT.md',
	fixable: false,
};

const LENGTH_PATTERN = /(?<![\w.-])(?:\d+(?:\.\d+)?|\.\d+)(?:px|rem)(?![\w-])/;

/**
 * Custom stylelint rule requiring lengths to be declared with the to-rem() function instead of raw
 * px/rem values, so they follow the root font size custom property:
 * - Raw px stays fixed on every device, raw rem is bound to the browser default instead of the
 *   KoliBri root font size token.
 * - Properties that must not scale (borders, outlines, shadows) are exempt by default and can be
 *   extended with the "ignoreProperties" secondary option.
 * - Applies to all SCSS files in src/ directory.
 */
const ruleFunction = (primaryOption, secondaryOptions) => {
	const ignored = new Set(DEFAULT_IGNORED_PROPERTIES);
	for (const property of secondaryOptions?.ignoreProperties ?? []) {
		ignored.add(property.toLowerCase());
	}

	return (root, result) => {
		if (!primaryOption) return;

		const filePath = result.root.source.input.from;
		if (!filePath) return;

		// Normalize path separators for cross-platform compatibility
		const normalizedPath = filePath.replace(/\\/g, '/');

		// Only apply to SCSS files in src directory
		const isInSrc = normalizedPath.includes('/src/') && normalizedPath.endsWith('.scss');
		if (!isInSrc) return;

		root.walkDecls((decl) => {
			if (ignored.has(decl.prop.toLowerCase())) return;
			if (!LENGTH_PATTERN.test(decl.value)) return;

			stylelint.utils.report({
				message: messages.expected(decl.prop, decl.value),
				node: decl,
				result,
				ruleName,
				severity: 'warning',
			});
		});
	};
};

ruleFunction.ruleName = ruleName;
ruleFunction.messages = messages;
ruleFunction.meta = meta;

export default stylelint.createPlugin(ruleName, ruleFunction);
