/**
 * Erzeugt die Mess-Seite für das Performance-Gate: <out>/kolibri-perf.html mit der gebauten
 * KoliBri-Dist als Kopie neben sich. Die Seite lädt den Stencil-Lazy-Loader aus der kopierten
 * Dist, wartet bis alle Mess-Tags definiert sind (window.kolibriReady) und stellt das
 * Einfüge-Stadium (#stage) bereit — genau die zwei Schnittstellen, die scripts/perf-gate.mjs
 * konsumiert. Beide Gate-Seiten (Basis und Kandidat) werden mit demselben Verfahren gebaut,
 * damit der A/B-Vergleich symmetrisch bleibt.
 *
 *   node scripts/build-perf-page.mjs --dist packages/components/dist --out perf-page
 */
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const arg = (name, fallback) => {
	const i = args.indexOf(`--${name}`);
	return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback;
};
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(arg('dist', join(root, 'packages/components/dist')));
const out = resolve(arg('out', join(root, 'perf-page')));

if (!existsSync(join(dist, 'loader', 'index.js'))) {
	console.error(`build-perf-page: keine Stencil-Dist mit loader unter ${dist} — vorher 'stencil build --prod'`);
	process.exit(3);
}

mkdirSync(out, { recursive: true });
cpSync(dist, join(out, 'dist'), { recursive: true });

const messTags = ['kol-input-text', 'kol-button', 'kol-heading', 'kol-progress', 'kol-quote', 'kol-badge'];
const html = `<!doctype html>
<html lang="de">
<head><meta charset="utf-8"><title>KoliBri Performance Gate</title></head>
<body>
<div id="stage"></div>
<script type="module">
	import { defineCustomElements } from './dist/loader/index.js';
	defineCustomElements();
	const tags = ${JSON.stringify(messTags)};
	window.kolibriReady = Promise.all(tags.map((t) => customElements.whenDefined(t))).then(
		() => new Promise((done) => setTimeout(done, 200)),
	);
</script>
</body>
</html>
`;
writeFileSync(join(out, 'kolibri-perf.html'), html);
console.log(`build-perf-page: ${out}/kolibri-perf.html + dist kopiert (loader-basiert, Mess-Tags: ${messTags.join(', ')})`);
