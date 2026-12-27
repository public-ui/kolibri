import preact from '@preact/preset-vite';
import { defineConfig } from 'vite';

// The React-family adapter of the seed template runs with the preact/compat of this template:
// the alias maps its React imports, and the dedupe keeps one copy of preact.
export default defineConfig({
	resolve: {
		alias: {
			'react-dom/test-utils': 'preact/test-utils',
			'react-dom': 'preact/compat',
			react: 'preact/compat',
			'react/jsx-runtime': 'preact/jsx-runtime',
		},
		dedupe: ['preact', 'react', 'react-dom'],
	},
	plugins: [preact()],
});
