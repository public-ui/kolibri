import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';
import { DEFAULT } from '@public-ui/theme-default';

/**
 * Registers the KoliBri web components in the browser. Called from `entry.client.tsx` before
 * the React hydration so the first client render upgrades the markup of the server output.
 */
export async function registerKolibri(): Promise<void> {
	await register(DEFAULT, defineCustomElements, { reflectInputValues: true });
}
