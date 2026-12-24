import { renderToString } from '@public-ui/hydrate';
import express from 'express';
import { cpSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { FIELDS, FIELD_COUNT } from './src/shared/model.js';

/**
 * Removes every HTML comment, including an unterminated one: in a browser an unclosed
 * comment marker comments out the rest of the document, so truncating at the marker matches
 * what the browser would render.
 */
function removeHtmlComments(html: string): string {
	let start = html.indexOf('<!--');
	while (start !== -1) {
		const end = html.indexOf('-->', start + 4);
		html = end === -1 ? html.slice(0, start) : html.slice(0, start) + html.slice(end + 3);
		start = html.indexOf('<!--', start);
	}
	return html;
}

/**
 * Copies the browser modules out of node_modules into the served app folder. The node_modules
 * directory itself is never served: it can contain private files.
 */
function copyBrowserModules(): void {
	for (const [source, target] of [
		['node_modules/@public-ui/components/dist', 'app/vendor/@public-ui/components/dist'],
		['node_modules/@public-ui/theme-default/dist', 'app/vendor/@public-ui/theme-default/dist'],
	] as const) {
		mkdirSync(path.join(target, '..'), { recursive: true });
		cpSync(source, target, { recursive: true });
	}
}

/**
 * Renders one KoliBri snippet on the server, so the browser receives the components with
 * their shadow DOM already built and the page shows content before the client loads.
 */
async function ssr(html: string): Promise<string> {
	const doc = (await renderToString(html, { prettyHtml: true })) as { html: string };

	const cutBody = /(.*\n)*.*<body>([\s\S]*?)<\/body>(\n.*)*/;
	doc.html = doc.html.replace(cutBody, '$2');
	const removeIds = /(c|s)-(id|mode)="[^"]+"/g;
	doc.html = doc.html.replace(removeIds, '');
	doc.html = removeHtmlComments(doc.html);
	const removeEmptyLines = /[\r\n]+/g;
	doc.html = doc.html.replace(removeEmptyLines, '');
	const removeHtmlSpaces = /\s{2,}/g;
	doc.html = doc.html.replace(removeHtmlSpaces, ' ');

	return doc.html.trim();
}

/** Maps a shared field definition to its server-renderable attribute markup. */
function fieldMarkup(field: (typeof FIELDS)[number]): string {
	const id = `field-${field.name}`;
	const base = ` id="${id}" _id="${id}" _label="${field.label}" _name="${field.name}" _touched="true"${field.required ? ' _required' : ''}${field.hint ? ` _hint="${field.hint}"` : ''}`;
	switch (field.kind) {
		case 'checkbox':
			return `<kol-input-checkbox${base}></kol-input-checkbox>`;
		case 'date':
			return `<kol-input-date${base}></kol-input-date>`;
		case 'email':
			return `<kol-input-email${base}></kol-input-email>`;
		case 'file':
			return `<kol-input-file${base}></kol-input-file>`;
		case 'number':
			return `<kol-input-number${base}${typeof field.min === 'number' ? ` _min="${field.min}"` : ''}${typeof field.max === 'number' ? ` _max="${field.max}"` : ''}></kol-input-number>`;
		case 'password':
			return `<kol-input-password${base}></kol-input-password>`;
		case 'radio':
			// The options cannot travel as an attribute; the client module assigns them.
			return `<kol-input-radio${base}></kol-input-radio>`;
		case 'range':
			return `<kol-input-range${base} _min="${field.min}" _max="${field.max}"${typeof field.step === 'number' ? ` _step="${field.step}"` : ''}></kol-input-range>`;
		case 'select':
			return `<kol-select${base}></kol-select>`;
		case 'textarea':
			return `<kol-textarea${base}${typeof field.rows === 'number' ? ` _rows="${field.rows}"` : ''}></kol-textarea>`;
		default:
			return `<kol-input-text${base}></kol-input-text>`;
	}
}

const app = express();
const port = 3305;

app.use('/assets', express.static('assets'));
app.use('/app', express.static('app'));

copyBrowserModules();

const metrics = [
	{ icon: 'kolicon-kolibri', label: 'Accessible components', value: '68' },
	{ icon: 'kolicon-check', label: 'Standards covered', value: 'WCAG 2.2 AA' },
	{ icon: 'kolicon-settings', label: 'German regulation', value: 'BITV 2.0' },
	{ icon: 'kolicon-link', label: 'Integrations', value: '14' },
];

const features = [
	{
		description: 'Every component ships WCAG 2.2 and BITV 2.0 compliant markup, keyboard support and ARIA wiring out of the box.',
		icon: 'kolicon-check',
		title: 'Accessible by default',
	},
	{
		description: 'A full light and dark palette comes with the default theme, switched by one property and rendered with light-dark().',
		icon: 'kolicon-settings',
		title: 'Themeable to the core',
	},
	{
		description: 'Web components work everywhere: React, Vue, Angular, Astro or plain HTML — this app exists in every flavor.',
		icon: 'kolicon-link',
		title: 'Framework agnostic',
	},
	{
		description: 'Client-side validation with an accessible error list and a confirmation dialog, ready to copy into real projects.',
		icon: 'kolicon-alert-success',
		title: 'Forms done right',
	},
];

void (async () => {
	const [heroButtons, formFields, formButtons, table, dialogButtons, footerLinks] = await Promise.all([
		ssr('<kol-button _icons="kolicon-chevron-down" _label="Go to the form" _variant="primary"></kol-button>'),
		ssr(FIELDS.map(fieldMarkup).join('')),
		ssr(
			'<kol-button _label="Send message" _type="submit" _variant="primary"></kol-button><kol-button _label="Reset form" _type="reset" _variant="secondary"></kol-button>',
		),
		ssr('<kol-table-stateful _label="Submitted data"></kol-table-stateful>'),
		ssr('<kol-button _label="Close" _variant="primary"></kol-button>'),
		ssr(
			'<kol-link _href="https://public-ui.github.io" _label="Documentation" _target="_blank"></kol-link><kol-link _href="https://github.com/public-ui/kolibri" _label="Source code" _target="_blank"></kol-link>',
		),
	]);

	app.get('/', (_req, res) => {
		res.send(`<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
	<meta charset="UTF-8" />
	<title>KoliBri Showcase | Express</title>
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<link rel="stylesheet" href="assets/kolicons/style.css" />
	<link rel="stylesheet" href="app/showcase.css" />
</head>
<body>
	<main>
		<section class="app-hero app-container">
			<div class="app-hero-badges">
				<span class="app-hero-badge">KoliBri 5</span>
				<span class="app-hero-badge">14 templates</span>
				<span class="app-hero-badge">WCAG 2.2 + BITV 2.0</span>
			</div>
			<label class="app-hero-switch"><kol-input-checkbox id="dark-switch" _label="Dark mode" _variant="switch"></kol-input-checkbox></label>
			<h1 class="app-hero-title">KoliBri <span class="app-hero-heart-mark">&#9829;</span> your framework.</h1>
			<p>This app is a starting point built with KoliBri — ${FIELD_COUNT} fields, server-rendered markup and an accessible confirmation dialog.</p>
			<div class="app-hero-actions">${heroButtons}<code class="app-hero-chip">npm create kolibri@latest -- --template express</code></div>
		</section>
		<div class="app-metrics app-container">
			${metrics.map((metric) => `<div class="app-metric"><span class="app-metric-label">${metric.label}<kol-icon _icons="${metric.icon}" _label="${metric.label} icon" class="app-metric-icon"></kol-icon></span><span class="app-metric-value">${metric.value}</span></div>`).join('')}
		</div>
		<section id="features" class="app-section app-container">
			<h2 class="app-section-title">What KoliBri brings with it</h2>
			<div class="app-features">
				${features.map((feature) => `<article class="app-feature" ><kol-icon _icons="${feature.icon}" _label="${feature.title} icon" class="app-feature-icon"></kol-icon><h3>${feature.title}</h3><p>${feature.description}</p></article>`).join('')}
			</div>
		</section>
		<section id="form" class="app-section app-container">
			<h2 class="app-section-title">Contact form</h2>
			<p class="app-section-intro">Every field is a real KoliBri component, server-rendered with hydrate. Submitting validates all fields, shows an accessible error list and opens the confirmation dialog.</p>
			<div class="app-form-panel">
				<kol-form id="kolibri-form">
						<div class="app-form-grid">${formFields}</div>
					<div class="app-form-actions">${formButtons}</div>
				</kol-form>
			</div>
		</section>
	</main>
	<footer class="app-footer">
		<div class="app-container app-footer-inner">${footerLinks}<span>Built with KoliBri — the accessible HTML standard.</span></div>
	</footer>
	<kol-dialog _label="Submitted data" _variant="card" _width="42rem" id="kolibri-dialog">
		<div class="app-dialog-body">${table}${dialogButtons}</div>
	</kol-dialog>
	<script type="module" src="/app/main.js"></script>
	<noscript>This website requires JavaScript for the form and the color scheme toggle.</noscript>
</body>
</html>`);
	});
})();

app.listen(port, () => {
	console.log(`KoliBri showcase listening on http://localhost:${port}`);
});
