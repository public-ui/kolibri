import { promises as fsPromises } from 'fs';

import { solidOutputTarget } from '@public-ui/stencil-solid-output-target';
import { svelteOutputTarget } from '@revolist/svelte-output-target';
import { postcss } from '@stencil-community/postcss';
import { angularOutputTarget } from '@stencil/angular-output-target';
import type { Config } from '@stencil/core';
import type { JsonDocs, OutputTarget } from '@stencil/core/internal';
import { reactOutputTarget } from '@stencil/react-output-target';
import { sass } from '@stencil/sass';
import { vueOutputTarget } from '@stencil/vue-output-target';
import { version as KOLIBRI_VERSION } from './package.json' assert { type: 'json' };

const TAGS = [
	'kol-abbr',
	'kol-accordion',
	'kol-alert',
	'kol-avatar',
	'kol-badge',
	'kol-breadcrumb',
	'kol-button',
	'kol-button-link',
	'kol-card',
	'kol-details',
	'kol-dialog',
	'kol-drawer',
	'kol-form',
	'kol-heading',
	'kol-icon',
	'kol-image',
	'kol-input-checkbox',
	'kol-input-color',
	'kol-input-date',
	'kol-input-email',
	'kol-input-file',
	'kol-input-number',
	'kol-input-password',
	'kol-input-radio',
	'kol-input-switch',
	'kol-input-text',
	'kol-input-toggle-button',
	'kol-kolibri',
	'kol-link',
	'kol-link-button',
	'kol-modal',
	'kol-nav',
	'kol-pagination',
	'kol-popover-button',
	'kol-progress',
	'kol-quote',
	'kol-select',
	'kol-skip-nav',
	'kol-spin',
	'kol-split-button',
	'kol-table-stateful',
	'kol-table-stateless',
	'kol-tabs',
	'kol-textarea',
	'kol-toolbar',
	'kol-tree',
	'kol-tree-item',
	'kol-version',
];
const EXCLUDE_TAGS = [];
const BUNDLES: {
	components: string[];
}[] = [];
TAGS.forEach((tag) => {
	BUNDLES.push({
		components: [tag],
	});
});
// console.log(TAGS, TAGS.length);

// const util = require('util');
// async function generateCSPHashes(config: Config, compilerCtx: any, buildCtx: any, docs: any): Promise<void> {
//   // console.log('config', config.bundles);
//   // console.log('compilerCtx', util.inspect(compilerCtx.moduleMap, { depth: 1 }));
//   console.log('buildCtx', util.inspect(buildCtx.components, { depth: 1 }));
//   return new Promise((resolve: Function) => {
//     // require('./hashing')();
//     resolve();
//   });
// }

async function generateCustomElementsJson(docsData: JsonDocs) {
	const jsonData = {
		version: KOLIBRI_VERSION,
		tags: docsData.components.map((component) => ({
			name: component.tag,
			// path: component.filePath,
			description: component.docs,

			attributes: component.props
				.filter((prop) => prop.attr)
				.map((prop) => ({
					name: prop.attr,
					type: prop.type,
					description: prop.docs,
					defaultValue: prop.default,
					required: prop.required,
				})),

			events: component.events.map((event) => ({
				name: event.event,
				description: event.docs,
			})),

			methods: component.methods.map((method) => ({
				name: method.name,
				description: method.docs,
				signature: method.signature,
			})),

			slots: component.slots.map((slot) => ({
				name: slot.name,
				description: slot.docs,
			})),

			cssProperties: component.styles
				.filter((style) => style.annotation === 'prop')
				.map((style) => ({
					name: style.name,
					description: style.docs,
				})),

			cssParts: component.parts.map((part) => ({
				name: part.name,
				description: part.docs,
			})),
		})),
	};

	// eslint-disable-next-line @typescript-eslint/no-unsafe-call
	await fsPromises.writeFile('./custom-elements.json', JSON.stringify(jsonData, null, 2));
}

let outputTargets: OutputTarget[] = [
	{
		type: 'dist',
	},
	{
		type: 'www',
		dir: 'www',
		serviceWorker: null,
		empty: false,
	},
	// {
	//   type: 'custom',
	//   name: 'CSP',
	//   generator: generateCSPHashes,
	// },
];
if (process.env.NODE_ENV === 'production') {
	outputTargets = outputTargets.concat([
		angularOutputTarget({
			componentCorePackage: '@public-ui/components',
			directivesProxyFile: '../adapters/angular/v20/src/components.ts',
			excludeComponents: EXCLUDE_TAGS,
			outputType: 'component',
		}),
		angularOutputTarget({
			componentCorePackage: '@public-ui/components',
			directivesProxyFile: '../adapters/angular/v21/src/components.ts',
			excludeComponents: EXCLUDE_TAGS,
			outputType: 'component',
		}),
		angularOutputTarget({
			componentCorePackage: '@public-ui/components',
			directivesProxyFile: '../adapters/angular/v22/src/components.ts',
			excludeComponents: EXCLUDE_TAGS,
			outputType: 'component',
		}),
		reactOutputTarget({
			outDir: '../adapters/react-legacy/src',
			excludeComponents: EXCLUDE_TAGS,
			transformTag: true,
		}),
		reactOutputTarget({
			outDir: '../adapters/react/src',
			excludeComponents: EXCLUDE_TAGS,
			transformTag: true,
		}),
		/*
		 * Solid and Svelte have no official Stencil output target: Solid generates through the
		 * @public-ui/stencil-solid-output-target fork, Svelte through a community target without tag
		 * name transformation.
		 */
		solidOutputTarget({
			componentCorePackage: '@public-ui/components',
			excludeComponents: EXCLUDE_TAGS,
			proxiesFile: '../adapters/solid/src/index.ts',
			includeDefineCustomElements: false,
		}),
		svelteOutputTarget({
			componentCorePackage: '@public-ui/components',
			excludeComponents: EXCLUDE_TAGS,
			proxiesFile: '../adapters/svelte/src/index.ts',
			includeDefineCustomElements: false,
		}),
		vueOutputTarget({
			componentCorePackage: '@public-ui/components',
			excludeComponents: EXCLUDE_TAGS,
			includeDefineCustomElements: false,
			proxiesFile: '../adapters/vue/src/index.ts',
			transformTag: true,
		}),
		{
			externalRuntime: false,
			minify: true,
			type: 'dist-custom-elements',
		},
		// {
		// 	type: 'dist-custom-elements-bundle',
		// 	externalRuntime: false,
		// },
		{
			// https://stenciljs.com/docs/hydrate-app
			type: 'dist-hydrate-script',
			dir: '../adapters/hydrate/dist',
		},
		{
			// https://stenciljs.com/docs/docs-vscode
			type: 'docs-vscode',
			file: 'vscode-custom-data.json',
		},
		{
			type: 'docs-custom',
			generator: generateCustomElementsJson,
		},
		// {
		//   file: 'docs.json',
		//   type: 'docs-json',
		// },
		{
			// dir: 'docs',
			footer: '',
			type: 'docs-readme',
			strict: true,
		},
	]);
}

export const config: Config = {
	// buildEs5: true,
	// https://stenciljs.com/docs/config-extras
	extras: {
		additionalTagTransformers: true,
		// appendChildSlotFix: true,
		// cloneNodeFix: true,
		enableImportInjection: true,
		// initializeNextTick: true,
		// lifecycleDOMEvents: true,
		// scriptDataOpts: true,
		// slotChildNodesFix: true,
	},
	// enableCache: true,
	invisiblePrehydration: true,
	hashFileNames: false,
	bundles: BUNDLES,
	globalScript: 'src/global/script.ts',
	// globalStyle: 'src/global/style.css',
	namespace: 'kolibri',
	preamble: 'KoliBri - The accessible HTML-Standard',
	outputTargets: outputTargets,
	/**
	 * `KOLIBRI_SOURCE_MAP=true` writes source maps in prod mode as well. The size gate
	 * (`pnpm size`) needs them to attribute the bytes of every chunk to its source modules.
	 * `scripts/stash-source-maps.mjs` moves them out of the outputs after the build.
	 */
	sourceMap: process.env.KOLIBRI_SOURCE_MAP === 'true' || 'dev',
	plugins: [
		sass({
			includePaths: ['node_modules'],
		}),
		postcss(),
	],
	rollupPlugins: {
		before: [],
		after: [],
	},
	taskQueue: 'immediate',
	env: {
		kolibriVersion: KOLIBRI_VERSION,
	},
	testing: {
		setupFilesAfterEnv: ['./test-env.js'],
		moduleNameMapper: {
			'^lodash-es$': 'lodash',
		},
	},
	/**
	 * @see https://github.com/stenciljs/core/pull/6389
	 */
	suppressReservedPublicNameWarnings: true,
	/**
	 * @see https://github.com/stenciljs/core/pull/6748
	 */
	suppressReservedEventNameWarnings: true,
};
