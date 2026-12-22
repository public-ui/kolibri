/**
 * Builds the two artifacts of the package:
 *
 *   dist/cli.mjs    – the command line tool, with the comment format and the status rules of
 *                     scripts/visual-review bundled in
 *   dist/page.html  – the review page of packages/tools/visual-review as one self-contained file.
 *                     Browsers load neither ES modules nor fetch() from file://, so script, styles and
 *                     fonts are inlined.
 */
import { build } from 'esbuild';
import * as fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const local = (file) => fileURLToPath(new URL(file, import.meta.url));

fs.rmSync(local('dist'), { recursive: true, force: true });

await build({
	entryPoints: [local('src/cli.mjs')],
	outfile: local('dist/cli.mjs'),
	bundle: true,
	platform: 'node',
	format: 'esm',
	target: 'node22',
	packages: 'external',
});

const page = await build({
	entryPoints: [local('../visual-review/src/main.tsx')],
	outdir: local('dist'),
	write: false,
	bundle: true,
	minify: true,
	format: 'iife',
	jsx: 'automatic',
	// The browser floor of light-dark(); an older target would rewrite the function.
	target: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
	define: { 'import.meta.env.DEV': 'false', 'import.meta.url': '""', 'process.env.NODE_ENV': '"production"' },
	loader: { '.eot': 'dataurl', '.svg': 'dataurl', '.ttf': 'dataurl', '.woff': 'dataurl', '.woff2': 'dataurl' },
	logOverride: { 'empty-import-meta': 'silent' },
});
const output = (extension) => page.outputFiles.find((file) => file.path.endsWith(extension)).text;
// Inside a script element, `</script` and `<!--` would end or change the parsing of the element.
const script = output('.js')
	.replace(/<\/(script)/gi, '<\\/$1')
	.replaceAll('<!--', '\\x3c!--');

fs.writeFileSync(
	local('dist/page.html'),
	`<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Visual Review</title>
<style>${output('.css')}</style>
</head>
<body>
<div id="app"></div>
<script src="report.js"></script>
<script>${script}</script>
<noscript>This page requires JavaScript.</noscript>
</body>
</html>
`,
);
