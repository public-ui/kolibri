/**
 * @fileoverview Shared ESLint flat config presets for the KoliBri monorepo.
 *
 * Every package builds its `eslint.config.mjs` from the presets exported here, so
 * plugin versions, ignore patterns and the common rule set are managed in exactly
 * one place. Package-specific concerns stay in the package's own config file and
 * are passed in via the preset options (`files`, `ignores`, `rules`, …).
 */

import js from '@eslint/js';
import stencilPlugin from '@stencil-community/eslint-plugin';
import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import boundariesPlugin from 'eslint-plugin-boundaries';
import jsonPlugin from 'eslint-plugin-json';
import jsxA11yPlugin from 'eslint-plugin-jsx-a11y';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import globals from 'globals';
import applyPassesRequired from './rules/apply-passes-required.js';
import decoratorOnOwnLine from './rules/decorator-on-own-line.js';
import noTranslateCastOrConcat from './rules/no-translate-cast-or-concat.js';
import propOptionalRequiresInitializer from './rules/prop-optional-requires-initializer.js';
import propRequiredNoInitializer from './rules/prop-required-no-initializer.js';
import requireBarrelImport from './rules/require-barrel-import.js';

/**
 * Custom KoliBri ESLint plugin (registered as `kolibri` in configs).
 */
export const kolibriPlugin = {
	rules: {
		'apply-passes-required': applyPassesRequired,
		'decorator-on-own-line': decoratorOnOwnLine,
		'prop-required-no-initializer': propRequiredNoInitializer,
		'prop-optional-requires-initializer': propOptionalRequiresInitializer,
		'require-barrel-import': requireBarrelImport,
		'no-translate-cast-or-concat': noTranslateCastOrConcat,
	},
};

/**
 * Ignore patterns shared by all packages.
 */
export const defaultIgnores = ['dist/**', 'node_modules/**', '**/assets/**'];

/**
 * Rules every package agrees on, regardless of language or framework.
 */
export const baseRules = {
	eqeqeq: 'error',
};

/**
 * All custom KoliBri rules are on by default: a package that uses the shared
 * presets gets every rule activated, and switching a rule off in its own
 * `rules` block is the explicit opt-out.
 */
export const kolibriGlobalRules = {
	'kolibri/decorator-on-own-line': 'error',
	'kolibri/no-translate-cast-or-concat': 'error',
};

/**
 * Config blocks for the custom rules that follow the component package layout.
 * The file patterns only match inside @public-ui/components, so the rules stay
 * inert in every other package without further configuration.
 *
 * @returns {import('eslint').Linter.Config[]}
 */
export function kolibriComponentConfigs() {
	return [
		// Requiredness must be threaded into apply — scoped to the web component layer. Appliers
		// outside a component config (items, behaviors, resolve-props) deliberately omit it.
		{
			files: ['src/components/**/*.{ts,tsx}', 'src/internal/functional-components/form-field/base-web-component.tsx'],
			plugins: {
				kolibri: kolibriPlugin,
			},
			rules: {
				'kolibri/apply-passes-required': 'error',
				'kolibri/prop-required-no-initializer': 'error',
				'kolibri/prop-optional-requires-initializer': 'error',
			},
		},
		// Barrel import rule – keep the existing non-Skeleton scope separate from the Skeleton boundary rules.
		{
			files: ['src/internals/**/*.{ts,tsx}', 'src/components/avatar/*.tsx'],
			plugins: {
				kolibri: kolibriPlugin,
			},
			rules: {
				'kolibri/require-barrel-import': 'error',
			},
		},
	];
}

/**
 * Recommended rule sets of @typescript-eslint. The plugin exposes its presets in
 * legacy format ({ plugins, rules }), so only the `rules` portion is exported for
 * spreading into flat config objects.
 */
export const tsRecommendedRules = tsPlugin.configs?.recommended?.rules ?? {};
export const tsTypeCheckedRules =
	tsPlugin.configs?.['recommended-type-checked']?.rules ?? tsPlugin.configs?.['recommended-requiring-type-checking']?.rules ?? {};

/*
 * Re-export the centrally managed plugins/parsers for package configs with
 * special needs (e.g. the Stencil setup in @public-ui/components).
 */
export { boundariesPlugin, globals, js, jsonPlugin, jsxA11yPlugin, reactHooksPlugin, reactPlugin, stencilPlugin, tsParser, tsPlugin };

/**
 * Preset for plain JavaScript (Node.js) packages.
 *
 * @param {object} [options]
 * @param {string[]} [options.files] Glob patterns of the files to lint.
 * @param {string[]} [options.ignores] Additional ignore patterns.
 * @param {Record<string, unknown>} [options.rules] Additional or overriding rules.
 * @returns {import('eslint').Linter.Config[]}
 */
export function nodeConfig({ files = ['src/**/*.{js,mjs}'], ignores = [], rules = {} } = {}) {
	return [
		{
			ignores: [...defaultIgnores, ...ignores],
		},
		{
			files,
			languageOptions: {
				globals: globals.node,
				parserOptions: {
					ecmaVersion: 'latest',
					sourceType: 'module',
				},
			},
			plugins: {
				kolibri: kolibriPlugin,
			},
			rules: {
				...js.configs.recommended.rules,
				...kolibriGlobalRules,
				...baseRules,
				...rules,
			},
		},
	];
}

/**
 * Preset for type-aware TypeScript linting.
 *
 * @param {object} options
 * @param {string} options.tsconfigRootDir Pass `import.meta.dirname` of the package config.
 * @param {string[]} [options.project] tsconfig file(s) used for type information.
 * @param {string[]} [options.files] Glob patterns of the files to lint.
 * @param {string[]} [options.ignores] Additional ignore patterns.
 * @param {Record<string, unknown>} [options.globals] Additional globals (e.g. `globals.node`).
 * @param {boolean} [options.jsx] Enable JSX parsing.
 * @param {boolean} [options.typeChecked] Spread the recommended + type-checked rule sets.
 * @param {Record<string, unknown>} [options.rules] Additional or overriding rules.
 * @returns {import('eslint').Linter.Config[]}
 */
export function typescriptConfig({
	tsconfigRootDir,
	project = ['./tsconfig.json'],
	files = ['src/**/*.{ts,tsx}'],
	ignores = [],
	globals: extraGlobals,
	jsx = false,
	typeChecked = false,
	rules = {},
} = {}) {
	if (!tsconfigRootDir) {
		throw new Error('typescriptConfig requires `tsconfigRootDir` (pass `import.meta.dirname`) to resolve tsconfig paths correctly in the monorepo.');
	}
	return [
		{
			ignores: [...defaultIgnores, ...ignores],
		},
		{
			files,
			languageOptions: {
				parser: tsParser,
				...(extraGlobals ? { globals: extraGlobals } : {}),
				parserOptions: {
					project,
					sourceType: 'module',
					tsconfigRootDir,
					...(jsx ? { ecmaFeatures: { jsx: true } } : {}),
				},
			},
			plugins: {
				'@typescript-eslint': tsPlugin,
				kolibri: kolibriPlugin,
			},
			rules: {
				// Standard recommended rules apply to every TypeScript package.
				...js.configs.recommended.rules,
				...tsRecommendedRules,
				// The noisy type-aware rule set is opt-in via `typeChecked`.
				...(typeChecked ? tsTypeCheckedRules : {}),
				// TypeScript itself reports unresolved identifiers more reliably than `no-undef`.
				'no-undef': 'off',
				// Monorepo-wide convention: ignore underscore-prefixed args and intentionally unused caught errors.
				'@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', caughtErrors: 'none', ignoreRestSiblings: true }],
				...baseRules,
				...kolibriGlobalRules,
				...rules,
			},
		},
		// The component-scoped custom rules ride along with every TypeScript preset; their
		// file patterns keep them inert outside @public-ui/components.
		...kolibriComponentConfigs(),
	];
}

/**
 * Preset for the theme packages (TypeScript with relaxed unsafe-* rules, because
 * themes consume the generated component types which may be untyped at lint time).
 *
 * @param {object} options
 * @param {string} options.tsconfigRootDir Pass `import.meta.dirname` of the package config.
 * @param {Record<string, unknown>} [options.rules] Additional or overriding rules.
 * @returns {import('eslint').Linter.Config[]}
 */
export function themeConfig({ tsconfigRootDir, rules = {} } = {}) {
	return typescriptConfig({
		tsconfigRootDir,
		rules: {
			'@typescript-eslint/no-namespace': 'off',
			'@typescript-eslint/no-unsafe-assignment': 'warn',
			'@typescript-eslint/no-unsafe-call': 'warn',
			'@typescript-eslint/no-unsafe-member-access': 'warn',
			...rules,
		},
	});
}

/**
 * Preset for the React sample applications (TypeScript + React + Hooks + a11y).
 *
 * @param {object} options
 * @param {string} options.tsconfigRootDir Pass `import.meta.dirname` of the package config.
 * @param {string[]} [options.ignores] Additional ignore patterns.
 * @param {Record<string, unknown>} [options.rules] Additional or overriding rules.
 * @returns {import('eslint').Linter.Config[]}
 */
export function reactConfig({ tsconfigRootDir, ignores = [], rules = {} } = {}) {
	return [
		// Reuse the shared TypeScript setup (parser, ignores, recommended rules).
		...typescriptConfig({
			tsconfigRootDir,
			project: true,
			files: ['src/**/*.{js,jsx,ts,tsx}'],
			ignores,
			jsx: true,
			globals: { ...globals.browser, ...globals.node },
			rules: {
				'@typescript-eslint/consistent-type-imports': 'error',
				'@typescript-eslint/no-unsafe-member-access': 'error',
				/**
				 * These are demonstration applications: examples intentionally use
				 * `any` to stay terse, so explicit `any` is allowed here.
				 */
				'@typescript-eslint/no-explicit-any': 'off',
				...rules,
			},
		}),
		// React / Hooks / a11y layer on top of the TypeScript base.
		//
		// The plugins' full `recommended` rule sets are intentionally NOT spread in
		// here: these are demonstration apps and enabling them surfaces ~100
		// pre-existing findings (positive tabindex, unescaped entities, exhaustive
		// deps, …) that are out of scope for the shared lint setup. A curated subset
		// is enabled instead; individual samples can opt into more via `rules`.
		{
			files: ['src/**/*.{js,jsx,ts,tsx}'],
			plugins: {
				react: reactPlugin,
				'react-hooks': reactHooksPlugin,
				'jsx-a11y': jsxA11yPlugin,
			},
			rules: {
				'react/no-unused-state': 'error',
				'react/react-in-jsx-scope': 'off',
				// Enable all recommended react-hooks rules
				...reactHooksPlugin.configs.recommended.rules,
			},
			settings: {
				react: { version: 'detect' },
			},
		},
	];
}
