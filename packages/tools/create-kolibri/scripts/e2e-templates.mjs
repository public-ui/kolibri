#!/usr/bin/env node
/**
 * Boots every template dev server and verifies the showcase in a real browser with Playwright:
 * components registered, empty submit shows the error list, a valid submit opens the
 * confirmation dialog with the data table, and the color scheme toggle switches the page.
 *
 * Requires the template dependencies (`pnpm templates:install`). Playwright is resolved from
 * the repository root workspace, where the visual test tooling already provides it.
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
	angular: { args: ['--port', '4201'], filter: 'create-kolibri-template-angular', url: 'http://localhost:4201' },
	astro: { args: ['--force', '--port', '4399'], filter: 'create-kolibri-template-astro', url: 'http://localhost:4399' },
	html: { args: [], filter: 'create-kolibri-template-html', url: 'http://localhost:3303' },
	nextjs: { args: ['-p', '3301'], filter: 'create-kolibri-template-nextjs', url: 'http://localhost:3301' },
	nuxt: { args: ['--port', '3302'], filter: 'create-kolibri-template-nuxt', url: 'http://localhost:3302' },
	react: { args: ['--port', '5181', '--strictPort'], filter: 'create-kolibri-template-react', url: 'http://localhost:5181' },
	'react-router': { args: ['--port', '5183', '--strictPort'], filter: 'create-kolibri-template-react-router', url: 'http://localhost:5183' },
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
	const child = spawn('pnpm', ['-C', templatesRoot, '--filter', template.filter, 'run', 'dev', ...template.args], {
		cwd: packageRoot,
		stdio: ['ignore', 'pipe', 'pipe'],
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
			child.kill('SIGTERM');
			await new Promise((resolve) => setTimeout(resolve, 1000));
			child.kill('SIGKILL');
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
	page.on('pageerror', (error) => pageErrors.push(error));
	const consoleErrors = [];
	page.on('console', (message) => {
		if (message.type() === 'error') {
			consoleErrors.push(message.text());
		}
	});

	await page.goto(template.url, { waitUntil: 'load', timeout: 60000 });
	await page.evaluate(() => {
		document.addEventListener(
			'submit',
			() => {
				window.__submitFired = true;
			},
			true,
		);
	});

	console.log(`    [${name}] step: components`);
	// The components must be registered and upgraded.
	await page.waitForFunction(() => Boolean(customElements.get('kol-input-text')), undefined, { timeout: 60000 });
	await page.waitForSelector('kol-input-text', { state: 'attached', timeout: 30000 });
	const fieldCount = await page
		.locator(
			'kol-form kol-input-text, kol-form kol-input-email, kol-form kol-input-number, kol-form kol-input-password, kol-form kol-input-date, kol-form kol-input-radio, kol-form kol-input-range, kol-form kol-select, kol-form kol-textarea, kol-form kol-input-checkbox, kol-form kol-input-file',
		)
		.count();
	if (fieldCount !== 16) {
		throw new Error(`${name}: expected 16 form fields, found ${fieldCount}`);
	}

	console.log(`    [${name}] step: empty submit`);
	// An empty submit shows the accessible error list with per-field messages.
	await page.locator('.app-form-actions kol-button').first().click();
	await page.waitForSelector('kol-form .kol-alert', { timeout: 15000 });
	const errorText = await page.locator('kol-form .kol-alert').first().textContent();
	if (!errorText.includes('is required.')) {
		throw new Error(`${name}: the error list does not contain the required message`);
	}

	console.log(`    [${name}] step: valid submit`);
	// A valid submit opens the confirmation dialog with the data table.
	const fill = (selector, value, element = 'input:not([data-form-associated])') => page.fill(`${selector} ${element}`, value);
	await page.locator('#field-salutation input:not([data-form-associated])').first().check();
	await fill('#field-firstName', 'Maria');
	await fill('#field-lastName', 'Musterfrau');
	await fill('#field-email', 'maria@example.com');
	await fill('#field-dateOfBirth', '1990-01-01');
	await fill('#field-attendees', '2');
	await fill('#field-password', 'super-secret-password');
	await page.locator('kol-select select:not([data-form-associated])').nth(0).selectOption({ label: 'Berlin' });
	await page.locator('kol-select select:not([data-form-associated])').nth(1).selectOption({ label: 'Accessibility' });
	await fill('#field-message', 'Hello, this is a test message.', 'textarea:not([data-form-associated])');
	await page.locator('#field-privacy input:not([data-form-associated])').first().check();
	await page.evaluate(() => {
		const dialog = document.querySelector('kol-dialog');
		const original = dialog.showModal.bind(dialog);
		dialog.showModal = () => {
			window.__showModalCalled = true;
			return original();
		};
	});
	await page.locator('.app-form-actions kol-button').first().click();
	try {
		await page.waitForSelector('kol-dialog dialog[open]', { timeout: 15000 });
	} catch (error) {
		const state = await page.evaluate(
			(consoleErrors) => ({
				submitFired: window.__submitFired === true,
				showModalCalled: window.__showModalCalled === true,
				errorListProp: JSON.stringify(document.querySelector('kol-form')?._errorList ?? null)?.slice(0, 200),
				formEntries: (() => {
					const f = document.querySelector('kol-form')?.shadowRoot?.querySelector('form');
					if (!f) return 'no inner form';
					const d = new FormData(f);
					return (
						Array.from(d.entries())
							.map(([k, v]) => k + '=' + String(v))
							.slice(0, 10)
							.join(', ') || 'EMPTY'
					);
				})(),
				consoleErrors: consoleErrors.slice(0, 3).join(' | ').slice(0, 300),
				dialogIsKol: document.querySelector('kol-dialog')?.tagName,
				dialogShowModal: typeof document.querySelector('kol-dialog')?.showModal,
				dialogShadowHasDialog: Boolean(document.querySelector('kol-dialog')?.shadowRoot?.querySelector('dialog')),
				values: JSON.stringify(window.__lastValues || null)?.slice(0, 200),
				dialogOpen: document.querySelector('kol-dialog')?.shadowRoot?.querySelector('dialog')?.open,
				alertVisible: Boolean(document.querySelector('kol-form .kol-alert')),
				alertText: document.querySelector('kol-form .kol-alert')?.textContent?.slice(0, 200),
				pageErrorsLen: 0,
			}),
			consoleErrors,
		);
		throw new Error(`${name}: dialog did not open; state=${JSON.stringify(state)}; errors=${pageErrors.map((e) => e.message.slice(0, 120)).join(' | ')}`);
	}
	const tableText = await page.evaluate(() => document.querySelector('kol-dialog kol-table-stateful')?.shadowRoot?.textContent ?? '');
	if (!tableText.includes('Maria') || !tableText.includes('Mrs.')) {
		throw new Error(`${name}: the confirmation dialog misses the submitted data (table=${tableText.slice(0, 150).replaceAll('\n', ' ')})`);
	}
	console.log(`    [${name}] step: close dialog`);
	await page.locator('kol-dialog kol-button').first().click();
	await page.waitForSelector('kol-dialog dialog[open]', { state: 'detached', timeout: 15000 }).catch(async () => {
		const stillOpen = await page.locator('kol-dialog dialog[open]').count();
		if (stillOpen > 0) {
			throw new Error(`${name}: the confirmation dialog does not close`);
		}
	});

	console.log(`    [${name}] step: scheme toggle`);
	// The color scheme toggle switches the document root.
	await page.locator('.app-header-nav kol-button').first().click();
	const scheme = await page.evaluate(() => document.documentElement.style.colorScheme);
	if (scheme !== 'dark' && scheme !== 'light') {
		throw new Error(`${name}: the color scheme toggle did not switch (scheme=${scheme})`);
	}

	if (pageErrors.length > 0) {
		throw new Error(`${name}: page errors during the run: ${pageErrors.map((error) => error.message).join(' | ')}`);
	}

	await context.close();
};

const only = process.argv[2];
const names = Object.keys(templates).filter((name) => !only || name === only);
const results = [];

for (const name of names) {
	const template = templates[name];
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
