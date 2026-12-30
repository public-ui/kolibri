import commonjs from '@rollup/plugin-commonjs';
import nodeResolve from '@rollup/plugin-node-resolve';
import typescript from '@rollup/plugin-typescript';
import autoprefixer from 'autoprefixer';
import postcss from 'rollup-plugin-postcss';

const createConfig = (output, external = []) => ({
	input: 'src/index.ts',
	external,
	output: output.map((options) => ({ ...options, sourcemap: true })),
	plugins: [
		typescript(),
		nodeResolve(),
		commonjs(),
		postcss({
			plugins: [autoprefixer()],
			inject: false,
			use: {
				sass: {
					outputStyle: 'compressed',
					silenceDeprecations: ['legacy-js-api'], // may be removed when the following issue has been resolved: https://github.com/egoist/rollup-plugin-postcss/issues/463
				},
			},
		}),
	],
});

export default [
	/* Self-contained: runs in the browser without a bundler or import map, e.g. from a CDN. */
	createConfig([
		{ file: 'dist/index.cjs', format: 'cjs' },
		{ file: 'dist/index.mjs', format: 'es' },
	]),
	/* For bundlers: imports the peer dependency, so the application ships its code only once. */
	createConfig([{ file: 'dist/index.bundler.mjs', format: 'es' }], ['@public-ui/components']),
];
