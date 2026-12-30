/**
 * Shareable Stylelint config that activates every custom KoliBri rule.
 *
 * A project that installs @public-ui/stylelint-rules extends this config and all
 * rules are active immediately; setting a rule to `null`/`false` in the project's
 * own config is the explicit opt-out. The rules are context-guarded: each one
 * only reports in the file contexts it is written for (component package,
 * theme package, layer/scss structure), so the config is safe to extend from
 * any package.
 *
 * Usage:
 *
 * ```json
 * { "extends": ["@public-ui/stylelint-rules/recommended"] }
 * ```
 */
export default {
	plugins: ['@public-ui/stylelint-rules'],
	rules: {
		'kolibri/common-component-css-must-be-in-layer': true,
		'kolibri/common-layer-name-convention': true,
		'kolibri/common-no-at-root': true,
		'kolibri/common-no-layer-in-reuse-files': true,
		'kolibri/common-no-root-selector': true,
		'kolibri/common-require-component-layer': true,
		'kolibri/common-require-to-rem': true,
		'kolibri/common-z-index-layers': true,
		'kolibri/component-allowed-layer-names': true,
		'kolibri/theme-allowed-layer-names': true,
		'kolibri/theme-require-global-layer': true,
	},
};
