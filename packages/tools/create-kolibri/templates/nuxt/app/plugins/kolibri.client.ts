import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';
import { DEFAULT } from '@public-ui/theme-default';

/**
 * Registers the KoliBri components on the client. The web components need the DOM, so the
 * plugin never runs during server rendering.
 */
export default defineNuxtPlugin(async () => {
	await register(DEFAULT, defineCustomElements, { reflectInputValues: true });
});
