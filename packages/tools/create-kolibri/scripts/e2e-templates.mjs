#!/usr/bin/env node
/**
 * Boots every template dev server and verifies the showcase in a real browser with Playwright:
 * components registered, empty submit shows the error list, a valid submit opens the
 * confirmation dialog with the data table, and the color scheme toggle switches the page.
 *
 * Requires the template dependencies (`pnpm -C templates install`). Playwright is resolved
 * from the repository root workspace, where the visual test tooling already provides it.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const templatesRoot = path.join(packageRoot, 'templates');

const resolvePlaywright = () => {
	let dir = packageRoot;
	while (true) {
		const candidate = path.join(dir, 'node_modules', 'playwright');
		if (existsSync(candidate)) {
			return createRequire(path.join(candidate, 'noop.js'))('playwright');
		}
		const parent = path.dirname(dir);
		if (parent === dir) {
			throw new Error('Playwright not found. Install it in the repository root or pass it via NODE_PATH.');
		}
		dir = parent;
	}
};

/** Dev server boot per template. `args` are appended to the package's dev script. */
const templates = {
	angular: { args: ['--port', '4201'], filter: 'create-kolibri-template-angular', url: 'http://localhost:4201', mode: 'property' },
	express: { args: [], filter: 'create-kolibri-template-express', url: 'http://localhost:3305', mode: 'property' },
	astro: { args: ['--force', '--port', '4399'], filter: 'create-kolibri-template-astro', url: 'http://localhost:4399', mode: 'property' },
	html: { args: [], filter: 'create-kolibri-template-html', url: 'http://localhost:3303', mode: 'property' },
	nextjs: { args: ['-p', '3301'], filter: 'create-kolibri-template-nextjs', url: 'http://localhost:3301' },
	nuxt: { args: ['--port', '3302'], filter: 'create-kolibri-template-nuxt', url: 'http://localhost:3302' },
	preact: { args: ['--port', '5187', '--strictPort'], filter: 'create-kolibri-template-preact', url: 'http://localhost:5187', mode: 'property' },
	react: { args: ['--port', '5181', '--strictPort'], filter: 'create-kolibri-template-react', url: 'http://localhost:5181' },
	'react-hook-form': { args: ['--port', '5184', '--strictPort'], filter: 'create-kolibri-template-react-hook-form', url: 'http://localhost:5184' },
	'react-router': { args: ['--port', '5183', '--strictPort'], filter: 'create-kolibri-template-react-router', url: 'http://localhost:5183' },
	solid: { args: ['--port', '5185', '--strictPort'], filter: 'create-kolibri-template-solid', url: 'http://localhost:5185' },
	svelte: { args: ['--port', '5186', '--strictPort'], filter: 'create-kolibri-template-svelte', url: 'http://localhost:5186' },
	vue: { args: ['--port', '5182', '--strictPort'], filter: 'create-kolibri-template-vue', url: 'http://localhost:5182' },
};

const waitForServer = async (url, timeoutMs) => {
	const started = Date.now();
	while (Date.now() - started < timeoutMs) {
		try {
			const response = await fetch(url, { redirect: 'manual' });
			if (response.status < 500) {
				return;
			}
		} catch {
			// The server is not up yet, keep polling.
		}
		await new Promise((resolve) => setTimeout(resolve, 500));
	}
	throw new Error(`Server did not respond within ${timeoutMs} ms: ${url}`);
};

const bootServer = (name, template) => {
	// detached + process-group kill: pnpm does not forward signals to the spawned dev server,
	// so a plain child.kill leaves orphaned servers holding the port.
	const child = spawn('pnpm', ['-C', templatesRoot, '--filter', template.filter, 'run', 'dev', ...template.args], {
		cwd: packageRoot,
		stdio: ['ignore', 'pipe', 'pipe'],
		detached: true,
	});
	let output = '';
	child.stdout.on('data', (chunk) => {
		output += chunk;
	});
	child.stderr.on('data', (chunk) => {
		output += chunk;
	});
	return {
		async stop() {
			try {
				process.kill(-child.pid, 'SIGTERM');
			} catch {
				child.kill('SIGTERM');
			}
			await new Promise((resolve) => setTimeout(resolve, 1000));
			try {
				process.kill(-child.pid, 'SIGKILL');
			} catch {
				child.kill('SIGKILL');
			}
		},
		waitUntilReady: () =>
			waitForServer(template.url, 120000).catch(() => {
				throw new Error(`${name} server failed to start:\n${output.slice(-2000)}`);
			}),
	};
};

const runChecks = async (browser, name, template) => {
	const context = await browser.newContext();
	const page = await context.newPage();
	const pageErrors = [];
	page.on('pageerror', (error) => pageErrors.push(error.message));

	console.log(`    [${name}] step: components`);
	await page.goto(template.url, { waitUntil: 'load', timeout: 60000 });
	// The components must be registered and upgraded.
	await page.waitForFunction(() => Boolean(customElements.get('kol-input-text')), undefined, { timeout: 60000 });
	await page.waitForSelector('kol-input-text', { state: 'attached', timeout: 30000 });
	// Give the template's own client module time to finish its setup before interacting.
	await page.waitForTimeout(1500);
	const fieldCount = await page
		.locator(
			'kol-form kol-input-text, kol-form kol-input-email, kol-form kol-input-number, kol-form kol-input-password, kol-form kol-input-date, kol-form kol-input-radio, kol-form kol-input-range, kol-form kol-select, kol-form kol-textarea, kol-form kol-input-checkbox, kol-form kol-input-file',
		)
		.count();
	if (fieldCount !== 16) {
		throw new Error(`${name}: expected 16 form fields, found ${fieldCount}`);
	}

	/**
	 * Property mode (uncontrolled templates): the host property mirrors the value into the
	 * hidden form-associated element that readFormValues reads. Event mode (state-bound
	 * templates like React Hook Form): real input events on the internal control drive the
	 * framework state through the adapter callbacks.
	 */
	const setField = (selector, property, value) =>
		page.evaluate(
			([selector, property, value]) => {
				const host = document.querySelector(selector);
				if (host) {
					host[property] = value;
				}
			},
			[selector, property, value],
		);
	const propertyMode = template.mode === 'property';
	const setValue = async (selector, value) => {
		if (propertyMode) {
			await setField(selector, '_value', value);
		} else {
			await page.fill(`${selector} :is(input,textarea):not([data-form-associated])`, value);
		}
	};
	const setChecked = async (selector, checked) => {
		if (propertyMode) {
			await setField(selector, '_checked', checked);
		} else {
			await page.locator(`${selector} input:not([data-form-associated])`).first().setChecked(checked);
		}
	};
	const setSelect = async (selector, index, label) => {
		if (propertyMode) {
			await setField(selector, '_value', label.value);
		} else {
			await page.locator('kol-select select:not([data-form-associated])').nth(index).selectOption({ label: label.label });
		}
	};
	const setRadio = async (selector, value) => {
		if (propertyMode) {
			await setField(selector, '_value', value);
		} else {
			await page.locator(`${selector} input:not([data-form-associated])`).first().check();
		}
	};
	const submitForm = () => page.evaluate(() => document.querySelector('kol-form')?.shadowRoot?.querySelector('form')?.requestSubmit());

	/**
	 * Runs axe-core over the whole document (deep shadow DOM included) and fails on
	 * critical or serious violations; moderate and minor ones are reported in the message.
	 */
	const runAxe = async (state) => {
		const axePath = path.join(packageRoot, '..', '..', '..', 'node_modules', 'axe-core', 'axe.min.js');
		await page.addScriptTag({ path: axePath });
		const result = await page.evaluate(() =>
			window.axe.run(document, {
				resultTypes: ['violations'],
			}),
		);
		const blocking = result.violations.filter((violation) => violation.impact === 'critical' || violation.impact === 'serious');
		const minor = result.violations.filter((violation) => violation.impact !== 'critical' && violation.impact !== 'serious');
		const describe = (violations) =>
			violations
				.map((violation) => `${violation.id} (${violation.nodes.length}×)`)
				.join(', ')
				.slice(0, 200);
		if (blocking.length > 0) {
			throw new Error(`${name}: axe found blocking violations in state "${state}": ${describe(blocking)} | minor: ${describe(minor) || '—'}`);
		}
		if (minor.length > 0) {
			console.log(`    [${name}] axe minor violations in state "${state}": ${describe(minor)}`);
		}
	};

	console.log(`    [${name}] step: empty submit`);
	// An empty submit shows the accessible error list with per-field messages.
	await submitForm();
	await page.waitForSelector('kol-form .kol-alert', { timeout: 15000 });
	const errorText = await page.locator('kol-form .kol-alert').first().textContent();
	if (!errorText.includes('is required.')) {
		throw new Error(`${name}: the error list does not contain the required message`);
	}
	console.log(`    [${name}] step: axe (error state)`);
	await runAxe('error state');

	console.log(`    [${name}] step: valid submit`);
	await setRadio('#field-salutation', 'mrs');
	await setValue('#field-firstName', 'Maria');
	await setValue('#field-lastName', 'Musterfrau');
	await setValue('#field-email', 'maria@example.com');
	await setValue('#field-dateOfBirth', '1990-01-01');
	await setValue('#field-attendees', '2');
	await setValue('#field-password', 'super-secret-password');
	await setSelect('#field-federalState', 0, { label: 'Berlin', value: 'berlin' });
	await setSelect('#field-topic', 1, { label: 'Accessibility', value: 'accessibility' });
	await setValue('#field-message', 'Hello, this is a test message.');
	await setChecked('#field-privacy', true);

	await submitForm();
	try {
		await page.waitForSelector('kol-dialog dialog[open]', { timeout: 15000 });
	} catch {
		const state = await page.evaluate(() => ({
			dialogOpen: document.querySelector('kol-dialog')?.shadowRoot?.querySelector('dialog')?.open === true,
			alertVisible: Boolean(document.querySelector('kol-form .kol-alert')),
			errors: JSON.stringify(document.querySelector('kol-form')?._errorList ?? [])?.slice(0, 200),
		}));
		throw new Error(`${name}: dialog did not open; state=${JSON.stringify(state)}; pageErrors=${pageErrors.join(' | ').slice(0, 200)}`);
	}

	// Server-rendered output can carry a second, empty table copy, and the row text may live
	// in a nested table component's own shadow root: the check reads the `_data` property of
	// any instance plus the rendered row count instead of the surface text.
	await page.waitForFunction(
		() => [...document.querySelectorAll('kol-dialog kol-table-stateful')].some((table) => (table.shadowRoot?.querySelectorAll('tbody tr').length ?? 0) >= 16),
		undefined,
		{ timeout: 15000 },
	);
	const tableState = await page.evaluate(() =>
		[...document.querySelectorAll('kol-dialog kol-table-stateful')].map((table) => ({
			rows: table.shadowRoot?.querySelectorAll('tbody tr').length ?? 0,
			data: JSON.stringify(table._data ?? []),
		})),
	);
	const hasSubmittedData = tableState.some((table) => table.rows >= 16 && table.data.includes('Maria') && table.data.includes('Mrs.'));
	if (!hasSubmittedData) {
		throw new Error(`${name}: the confirmation dialog misses the submitted data (tables=${JSON.stringify(tableState)})`);
	}
	console.log(`    [${name}] step: axe (dialog state)`);
	await runAxe('dialog state');

	console.log(`    [${name}] step: close dialog`);
	await page.evaluate(() => {
		const dialog = document.querySelector('kol-dialog');
		const close = dialog?.close?.bind(dialog);
		if (close) {
			void close();
		}
	});
	await page.waitForSelector('kol-dialog dialog[open]', { state: 'detached', timeout: 15000 }).catch(async () => {
		const stillOpen = await page.locator('kol-dialog dialog[open]').count();
		if (stillOpen > 0) {
			throw new Error(`${name}: the confirmation dialog does not close`);
		}
	});

	console.log(`    [${name}] step: scheme toggle`);
	// The dark mode switch lives in the hero of every template; click the native input
	// inside the component's shadow root so the change event reaches the app state.
	// Playwright pierces shadow DOM: the dark switch's internal control carries the id in
	// some frameworks, the host in others.
	await page.locator('#dark-switch kol-input-checkbox input, #dark-switch input, #dark-switch').first().click();
	await page.waitForTimeout(400);
	const scheme = await page.evaluate(() => document.documentElement.style.colorScheme);
	if (scheme !== 'dark' && scheme !== 'light') {
		throw new Error(`${name}: the color scheme toggle did not switch (scheme=${scheme})`);
	}
	console.log(`    [${name}] step: axe (${scheme} scheme)`);
	await runAxe(`${scheme} scheme`);

	if (pageErrors.length > 0) {
		throw new Error(`${name}: page errors during the run: ${pageErrors.join(' | ')}`);
	}

	await context.close();
};

const only = process.argv[2];
const names = Object.keys(templates).filter((name) => !only || name === only);
const results = [];

for (const name of names) {
	const template = templates[name];
	// A leftover server on the template port would answer the readiness poll and then vanish
	// or serve the wrong app: fail fast with an actionable message instead.
	try {
		const response = await fetch(template.url, { redirect: 'manual' });
		if (response.status < 500) {
			throw new Error(`a leftover dev server already listens on ${template.url}. Kill it and rerun.`);
		}
	} catch (error) {
		if (error instanceof Error && error.message.includes('leftover')) {
			results.push({ failure: error.message, name });
			console.log(`✖ ${name}
    ${error.message}`);
			continue;
		}
	}
	const server = bootServer(name, template);
	let failure;
	try {
		await server.waitUntilReady();
		const { chromium } = resolvePlaywright();
		const browser = await chromium.launch();
		try {
			await runChecks(browser, name, template);
		} finally {
			await browser.close();
		}
	} catch (error) {
		failure = error instanceof Error ? error.message : String(error);
	} finally {
		await server.stop();
	}
	results.push({ failure, name });
	console.log(failure ? `✖ ${name}\n    ${failure.replaceAll('\n', '\n    ')}` : `✔ ${name}`);
}

const failed = results.filter((result) => result.failure);
console.log(`\n${results.length - failed.length}/${results.length} templates passed.`);
if (failed.length > 0) {
	process.exit(1);
}
