/**
 * Entry point of the framework-free showcase. The KoliBri components load as native ES
 * modules from node_modules and the page is rendered through the shared showcase module.
 */
import { register } from '../node_modules/@public-ui/components/dist/index.js';
import { defineCustomElements } from '../node_modules/@public-ui/components/dist/loader/index.js';
import { DEFAULT } from '../node_modules/@public-ui/theme-default/dist/index.mjs';

import { buildShowcase } from './showcase.js';

void register(DEFAULT, defineCustomElements, { reflectInputValues: true }).then(() => {
	const root = document.querySelector('#app');
	if (root) {
		buildShowcase(root);
	}
});
