import react from '@vitejs/plugin-react-swc';
import path from 'node:path';
import { defineConfig } from 'vite';

/* The review page is deployed to gh-pages under visual/ next to the per-pull-request folders
   visual/pr-<n>/ it reads. Relative asset paths keep it independent of the host path. */
export default defineConfig({
	root: __dirname,
	base: './',
	plugins: [react()],
	resolve: {
		dedupe: ['react', 'react-dom'],
	},
	build: {
		/*
		 * `light-dark()` must survive the build. Against an older CSS target the minifier rewrites it
		 * into a `prefers-color-scheme` media query that ignores the `color-scheme` property, while the
		 * theme CSS adopted into the shadow roots keeps honouring it. The target is the browser floor
		 * `light-dark()` needs.
		 */
		cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
		emptyOutDir: true,
		sourcemap: true,
	},
	server: {
		port: 9292,
		fs: {
			/* The icon font CSS of @public-ui/components resolves its font files through `/@fs` URLs into the workspace. */
			allow: [path.resolve(__dirname, '..', '..', '..')],
		},
	},
});
