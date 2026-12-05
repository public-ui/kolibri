import type { E2EPage } from '@stencil/playwright';

/** The module entry of the build under test, which exports `register` (see `input-behavior-contract.ts`). */
const MODULE_ENTRY_PATH = `${(process.env.STENCIL_ENTRY_PATH ?? '/build/kolibri').replace(/\/[^/]*$/, '')}/index.esm.js`;

/**
 * Registers feature flags in the page's theming store. Must run after content is set (the import
 * resolves against the served build); the components read the flags live at render time, so the
 * label write below forces the re-render that applies them to components without an `_on` prop
 * (e.g. kol-popover-button).
 *
 * @param tag - The tag of the component under test, whose `_label` is written and restored.
 */
export const registerFeatures = async (page: E2EPage, tag: string, features: Record<string, unknown>): Promise<void> => {
	await page.evaluate(
		async ({ entryPath, flagMap }: { entryPath: string; flagMap: Record<string, unknown> }) => {
			const { register } = (await import(entryPath)) as {
				register: (themes: unknown[], loaders: unknown[], options: object) => Promise<unknown>;
			};
			await register([], [], { features: flagMap });
		},
		{ entryPath: MODULE_ENTRY_PATH, flagMap: features },
	);

	const originalLabel: unknown = await page.locator(tag).evaluate((element: HTMLElement & { _label?: unknown }) => element._label);
	const fallbackLabel = typeof originalLabel === 'string' && originalLabel.length > 0 ? originalLabel : 'Label';
	const probeLabel = `${fallbackLabel} (feature flag probe)`;
	await page.locator(tag).evaluate((element: HTMLElement & { _label?: unknown }, label: string) => {
		element._label = label;
	}, probeLabel);
	await page.waitForChanges();
	await page.locator(tag).evaluate((element: HTMLElement & { _label?: unknown }, label: string) => {
		element._label = label;
	}, fallbackLabel);
	await page.waitForChanges();
};

/** Registers the focusable disabled model for the component under `tag`. */
export const registerFocusableDisabledModel = (page: E2EPage, tag: string): Promise<void> => registerFeatures(page, tag, { disabledBehavior: 'focusable' });
