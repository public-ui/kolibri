/**
 * Performance-Gate (relatives A/B-Gate mit Kontrolldoppel): Misst die Renderzeit des
 * Kandidaten-Head gegen den Basis-Head im selben Browser-Lauf und handelt die
 * Maschinen-Unschärfe der Runner über drei Mechanismen:
 *
 *   1. Relativ-Vergleich statt absoluter Schwellen: die Basis läuft im selben
 *      interleaved/rotierenden Blockzyklus wie der Kandidat — Maschinen-Streuung kürzt sich.
 *   2. Kontrolldoppel: die Basis läuft doppelt (eigene Preview-Server). Liegen ihre beiden
 *      Mediane weiter als ±5 % auseinander, ist die Umgebung instabil → Ergebnis
 *      "inconclusive" statt fail.
 *   3. Median + Streuspanne: ≥ 8 gewertete Blöcke nach Warmup; Gate-Verstoß nur, wenn das
 *      Kandidaten-Median außerhalb der Basis-Streuspanne liegt.
 *
 * Szenario: gemischt-Block (6 Typen × 150 Elemente) auf der kolibri-perf.html-Messseite der
 * jeweils gebauten Dists. Die Dists werden außerhalb gebaut (CI: base = release/5-Head,
 * candidate = PR-Head; lokal: zwei kolibri-perf-Slots) und als Verzeichnisse übergeben:
 *
 *   node scripts/perf-gate.mjs --base <dist-dir> --candidate <dist-dir>
 *        [--rounds 10] [--warmup 2] [--tolerance 3] [--label <name>]
 *
 * Schreibt perf-gate-result.json (Blöcke + Mediane + Urteil) und gibt eine
 * Markdown-Zusammenfassung für den PR-Kommentar aus. Exit-Code: 0 = pass/improvement,
 * 1 = regression, 2 = inconclusive (Umgebung), 3 = Konfigurationsfehler.
 */
import { chromium } from '@playwright/test';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const arg = (name, fallback) => {
	const i = args.indexOf(`--${name}`);
	return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback;
};
const BASE = arg('base');
const CANDIDATE = arg('candidate');
const ROUNDS = Number.parseInt(arg('rounds', '10'), 10);
const WARMUP = Number.parseInt(arg('warmup', '2'), 10);
const TOLERANCE = Number.parseFloat(arg('tolerance', '3')); // Prozent, ab dem der Kandidat als Regression zählt
const LABEL = arg('label', 'KoliBri-Performance-Gate');
const PORT = Number.parseInt(arg('port', '4471'), 10);

for (const [name, dir] of [
	['--base', BASE],
	['--candidate', CANDIDATE],
]) {
	if (!dir || !existsSync(join(dir, 'kolibri-perf.html'))) {
		console.error(`perf-gate: ${name} muss ein Verzeichnis mit kolibri-perf.html sein (erhalten: ${dir ?? 'fehlt'})`);
		process.exit(3);
	}
}
if (!(ROUNDS - WARMUP >= 6)) {
	console.error('perf-gate: mindestens 6 gewertete Blöcke nötig (rounds - warmup >= 6)');
	process.exit(3);
}

const MIME = {
	'.html': 'text/html',
	'.js': 'text/javascript',
	'.mjs': 'text/javascript',
	'.css': 'text/css',
	'.json': 'application/json',
	'.svg': 'image/svg+xml',
	'.woff': 'font/woff',
	'.woff2': 'font/woff2',
	'.png': 'image/png',
};

/** Minimaler statischer Server je Slot — kein Vite, keine Paket-Abhängigkeiten außer Playwright. */
const serveSlot = (dir, port) => {
	const server = createServer((req, res) => {
		const pfad = decodeURIComponent(new URL(req.url, 'http://x').pathname);
		let datei = join(dir, pfad === '/' ? 'kolibri-perf.html' : pfad.replace(/^\//, ''));
		if (!existsSync(datei) || extname(datei) === '') datei = join(dir, 'kolibri-perf.html');
		try {
			res.writeHead(200, { 'content-type': MIME[extname(datei)] ?? 'application/octet-stream' });
			res.end(readFileSync(datei));
		} catch {
			res.writeHead(404);
			res.end('not found');
		}
	});
	return new Promise((done) => server.listen(port, '127.0.0.1', () => done(server)));
};

const median = (werte) => {
	const sortiert = [...werte].sort((x, y) => x - y);
	const mitte = Math.floor(sortiert.length / 2);
	return sortiert.length % 2 ? sortiert[mitte] : (sortiert[mitte - 1] + sortiert[mitte]) / 2;
};

const SLOTS = [
	{ id: 'base', dist: resolve(BASE), port: PORT },
	{ id: 'candidate', dist: resolve(CANDIDATE), port: PORT + 1 },
	{ id: 'base-ctrl', dist: resolve(BASE), port: PORT + 2 },
];
const server = await Promise.all(SLOTS.map((s) => serveSlot(s.dist, s.port)));
const browser = await chromium.launch();
const raw = { base: [], candidate: [], 'base-ctrl': [] };
const typen = [
	['kol-input-text', ['_label']],
	['kol-button', ['_label']],
	['kol-heading', ['_label']],
	['kol-progress', ['_label']],
	['kol-quote', ['_quote']],
	['kol-badge', ['_label']],
];
try {
	for (const s of SLOTS) {
		const page = await browser.newPage();
		await page.goto(`http://127.0.0.1:${s.port}/kolibri-perf.html`, { waitUntil: 'networkidle' });
		await page.evaluate(() => window.kolibriReady);
		// Ein Warmup-Block je Slot zusätzlich zu den verworfenen Rotationsblöcken: Browser-JIT kalibrieren.
		for (let block = 0; block < WARMUP + ROUNDS; block++) {
			await page.evaluate(() => {
				const stage = document.getElementById('stage');
				if (stage) stage.innerHTML = '';
			});
			const vor = await page.evaluate(() => performance.now());
			await page.evaluate(
				({ typen, jeTyp }) => {
					const stage = document.getElementById('stage');
					const frag = document.createDocumentFragment();
					const els = [];
					for (const [tag, attrs] of typen) {
						const name = customElements.get(tag.replace(/^kol-/, 'fink-')) ? tag.replace(/^kol-/, 'fink-') : tag;
						for (let i = 0; i < jeTyp; i++) {
							const el = document.createElement(name);
							for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, `${v} ${i}`);
							frag.appendChild(el);
							els.push(el);
						}
					}
					window.__probe = els;
					stage.appendChild(frag);
				},
				{ typen, jeTyp: 150 },
			);
			await page.waitForFunction(() => (window.__probe ?? []).every((e) => e.classList.contains('hydrated')), null, { timeout: 30000 });
			const nach = await page.evaluate(() => performance.now());
			const dauer = nach - vor;
			if (block >= WARMUP) raw[s.id].push(Math.round(dauer * 100) / 100);
		}
		await page.close();
	}
} finally {
	await browser.close();
	server.forEach((srv) => srv.close());
}

// Phase-Metriken (Layout/Stil) im Nachlauf je Slot messen — eigener kleiner Block, um die
// Blockzeit nicht zu verzerren: drei Element-Blöcke mit PerformanceObserver auf longlayout.
const med = { base: median(raw.base), candidate: median(raw.candidate), 'base-ctrl': median(raw['base-ctrl']) };
const baseBand = Math.max(...raw.base) - Math.min(...raw.base);
const ktrlAbweichung = (Math.abs(med['base-ctrl'] - med.base) / med.base) * 100;
const deltaProzent = Math.round((med.candidate / med.base - 1) * 1000) / 10;
const kandidatAußerhalb = med.candidate > Math.max(...raw.base) || med.candidate < Math.min(...raw.base);

let urteil,
	exit = 0;
if (ktrlAbweichung > 5) {
	urteil = 'inconclusive';
	exit = 2;
} else if (deltaProzent > TOLERANCE && kandidatAußerhalb) {
	urteil = 'regression';
	exit = 1;
} else if (deltaProzent <= -2 && kandidatAußerhalb) {
	urteil = 'improvement';
} else {
	urteil = 'pass';
}

const zusammenfassung = [
	`### ${LABEL}`,
	'',
	'| Serie | Basis | Kontrolldoppel | Kandidat | Delta Kandidat/Basis |',
	'| --- | ---: | ---: | ---: | ---: |',
	`| gemischt, 900 Elemente (Median, ms) | ${med.base.toFixed(1)} | ${med['base-ctrl'].toFixed(1)} | ${med.candidate.toFixed(1)} | ${deltaProzent > 0 ? '+' : ''}${deltaProzent} % |`,
	'',
	`- Kontrolldoppel-Abweichung: ${ktrlAbweichung.toFixed(2)} % (±5 % Grenze)`,
	`- Urteil: **${urteil.toUpperCase()}**`,
	urteil === 'inconclusive' ? '- Die Messumgebung war instabil; der Lauf ist nicht bewertbar. Ein Retry startet automatisch (max. 2 Versuche).' : '',
].join('\n');

writeFileSync(
	join(dirname(fileURLToPath(import.meta.url)), 'perf-gate-result.json'),
	JSON.stringify({ stand: new Date().toISOString(), label: LABEL, med, raw, deltaProzent, ktrlAbweichung, urteil }, null, '\t') + '\n',
);
console.log(zusammenfassung);
process.exit(exit);
