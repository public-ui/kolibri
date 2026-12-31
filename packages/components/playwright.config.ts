import { devices, expect } from '@playwright/test';
import { createConfig, matchers } from '@stencil/playwright';

expect.extend(matchers);

const TEST_PORT = '3333';
const TEST_URL = `http://localhost:${TEST_PORT}`;
const HOST_EVENTS_TEST = /\/host-events\.e2e\.ts$/;

/* See https://playwright.dev/docs/test-configuration */
export default createConfig({
	testMatch: /.*\.e2e\.ts$/,
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	reporter: [['html', { open: 'never' }]],
	projects: [
		{
			name: 'chromium',
			use: { ...devices['Desktop Chrome'] },
		},
		// The host events depend on how a browser reports the focus across shadow boundaries, so they are checked in each engine.
		{
			name: 'firefox',
			testMatch: HOST_EVENTS_TEST,
			use: { ...devices['Desktop Firefox'] },
		},
		{
			name: 'webkit',
			testMatch: HOST_EVENTS_TEST,
			use: { ...devices['Desktop Safari'] },
		},
	],
	use: {
		baseURL: TEST_URL,
		timezoneId: 'Europe/Berlin',
		screenshot: 'only-on-failure',
		trace: 'retain-on-failure',
	},
	webServer: {
		url: TEST_URL,
		reuseExistingServer: false,
		/* The builtin Stencil server sometimes fails to serve some assets which leads to intermittent test failures. Use a more stable server (without watcher) for CI: */
		...(process.env.CI ? { command: `stencil build --dev && mv dist/kolibri dist/build && npx serve dist -p ${TEST_PORT} -L` } : {}),
	},
});
