import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [svelte()],
	resolve: {
		alias: [
			// The published @public-ui/svelte imports this deep path, which the exports map of the
			// published @public-ui/components does not list yet; the alias resolves it directly.
			{
				find: '@public-ui/components/dist/loader',
				replacement: new URL('./node_modules/@public-ui/components/dist/loader/index.js', import.meta.url).pathname,
			},
		],
	},
});
