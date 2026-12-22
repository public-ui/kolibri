import { expect, test } from '@playwright/test';
import { SNAPSHOT_ANNOTATION, routeToSnapshotName } from '../src/visual-reporter.js';
import { ROUTES } from './sample-app.routes.js';

// https://playwright.dev/docs/emulation
test.use({
	locale: 'de-DE',
	isMobile: false,
	timezoneId: 'Europe/Berlin',
	/* The height must be a real value: with `height: 0`, Firefox gives full-width blocks no size and they
	   become uncapturable. Element screenshots capture blocks taller than the viewport completely. */
	viewport: {
		width: 800,
		height: 400,
	},
});

const DEFAULT_SNAPSHOT_OPTIONS = {
	animations: 'disabled',
	fullPage: true,
	maxDiffPixelRatio: 0,
	scale: 'css', // 'css' or 'device'
	timeout: 10000,
};

/**
 * Sample views mark their variant blocks with a `data-visual-block` attribute (see SampleBlock in
 * @public-ui/sample-react). Each block is captured as an individual element screenshot instead of one
 * full-page screenshot per route: a change only affects the block's own snapshot instead of cascading
 * through the whole page. Routes that should deliberately be captured as a whole page (toast,
 * composition tests) set `snapshot.forceFullPage` in sample-app.routes.js. A route without blocks and
 * without `forceFullPage` fails the test – every new sample must declare its blocks explicitly.
 */
const BLOCK_SELECTOR = '[data-visual-block]';
const BLOCK_ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/; // kebab-case
const MAX_BLOCK_ID_LENGTH = 30; // keeps snapshot file paths safely below the Windows path limit

/**
 * Blocks that set SampleBlock's `skipSnapshot` prop carry this marker instead of `data-visual-block`:
 * heading, layout and debug outline stay, but no screenshot is taken. A route whose page renders only
 * skipped blocks is legitimate – the sample relies on theme-exclusive variants the active theme does
 * not provide – and is skipped instead of failing. A route without any marker at all still fails,
 * because an unmarked sample must stay visible.
 */
const SKIPPED_SELECTOR = '[data-visual-block-skipped]';

/**
 * Blocks that set SampleBlock's `narrow` prop are captured a second time at 320 px viewport width to
 * guard the reflow behaviour required by WCAG 1.4.10 – the successor of the former 400 % zoom pass,
 * which produced one whole-page screenshot per route and was switched off on 150 of 158 routes.
 * The opt-in deliberately lives on the block instead of the route: only the sample itself knows
 * whether narrow width changes its layout.
 */
const NARROW_SELECTOR = '[data-visual-block][data-visual-narrow]';
/**
 * 320 × 256 CSS pixels is the viewport WCAG 1.4.10 asks content to reflow into. The height must be a
 * real value: with `height: 0` components that size themselves from the viewport collapse to zero
 * height (KolTable does so in the default and bwst themes) and the block becomes uncapturable.
 * Element screenshots capture the whole block even when it is far taller than the viewport, so the
 * small height costs no coverage.
 */
const NARROW_VIEWPORT = { width: 320, height: 256 };
const BLOCK_VISIBLE_TIMEOUT = 10000;

/**
 * Every snapshot covers its block plus this margin on each side, so a shadow or focus outline that
 * reaches beyond the block stays in the image. Everything outside the block is hidden during the
 * capture, so a neighbouring block or trigger never appears in the margin.
 */
const BLOCK_MARGIN = 16;

/**
 * Blocks that set SampleBlock's `overlay` prop are captured as the region of their open overlay: a
 * modal dialog or a popover lies in the top layer, outside the block's box.
 */
const OVERLAY_ATTRIBUTE = 'data-visual-overlay';

/**
 * Captures one screenshot and announces it to the visual reporter. Every screenshot of this spec must go
 * through here (guarded by a test in test/visual-reporter.test.mjs):
 *
 * - `expect.soft`: a mismatch is a review case, not a reason to abort the route, so the remaining blocks
 *   are still captured and the report lists every changed block of a route at once. Retries stay at the
 *   global setting – a differing route re-renders on retry, but so does a block that was slow to appear.
 * - the annotation: a passing comparison leaves no attachment behind, so it is the only signal that the
 *   snapshot was compared at all – without it the reporter could not tell an unchanged block from a
 *   removed one.
 */
async function captureSnapshot(target, fileName, options) {
	await expect.soft(target).toHaveScreenshot(fileName, options);
	test.info().annotations.push({ type: SNAPSHOT_ANNOTATION, description: fileName });
}

/** Reads the `data-visual-block` ids of all elements matching `selector`, in document order. */
async function readBlockIds(page, selector) {
	return page.$$eval(selector, (elements) => elements.map((element) => element.getAttribute('data-visual-block')));
}

/**
 * Moves the page down until the block starts at a whole pixel. A fractional position alters the
 * anti-aliasing of the whole block, so without this a fractional height change of one block would alter
 * the screenshots of all blocks below it. Moving the block alone would push it over the block below,
 * whose top edge would then appear in the screenshot.
 */
const snapToWholePixel = (element) => {
	const page = document.documentElement;
	page.style.position = 'relative';
	page.style.top = '';
	const top = element.getBoundingClientRect().top + window.scrollY;
	page.style.top = `${Math.ceil(top) - top}px`;
};

/**
 * Returns the viewport region of the open overlays in the block, searched through open shadow roots, or
 * `null` while none is open. The region spans every visible element of an overlay, because an overlay's
 * content can lie outside its own box (the fixed wrapper of the drawer, the tooltip of a focused button).
 * A modal dialog covers the page, so its region is the dialog alone; a popover's region includes the
 * block that anchors it.
 */
const findOverlayRegion = (block) => {
	const descendants = (root) => {
		const elements = [];
		for (const element of root.querySelectorAll('*')) {
			elements.push(element);
			if (element.shadowRoot) {
				elements.push(...descendants(element.shadowRoot));
			}
		}
		return elements;
	};
	const overlays = descendants(block).filter(
		(element) => (element.localName === 'dialog' && element.open) || (element.hasAttribute('popover') && element.matches(':popover-open')),
	);
	if (overlays.length === 0) {
		return null;
	}
	const modal = overlays.find((element) => element.matches(':modal'));
	const parts = modal ? [modal, ...descendants(modal)] : [block, ...overlays.flatMap((overlay) => [overlay, ...descendants(overlay)])];
	const rects = parts
		.filter((element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
		.map((element) => element.getBoundingClientRect())
		.filter((rect) => rect.width > 0 && rect.height > 0);
	if (rects.length === 0) {
		return null;
	}
	return {
		left: Math.min(...rects.map((rect) => rect.left)),
		top: Math.min(...rects.map((rect) => rect.top)),
		right: Math.max(...rects.map((rect) => rect.right)),
		bottom: Math.max(...rects.map((rect) => rect.bottom)),
	};
};

/**
 * Hides everything outside the block with `visibility: hidden`, which keeps the layout: the margin around
 * a block may reach a neighbouring block or a trigger. `window.__restoreOutsideBlock` restores the page.
 */
const hideOutsideBlock = (block) => {
	const hidden = [];
	for (let element = block; element.parentElement; element = element.parentElement) {
		for (const sibling of element.parentElement.children) {
			if (sibling !== element) {
				hidden.push([sibling, sibling.style.visibility]);
				sibling.style.visibility = 'hidden';
			}
		}
	}
	window.__restoreOutsideBlock = () => hidden.forEach(([element, visibility]) => (element.style.visibility = visibility));
};

/** Captures the region of the block's open overlay, widened by the margin and kept inside the viewport. */
async function captureOverlay(page, block, route, blockId, fileName, options) {
	let region = null;
	try {
		await expect.poll(async () => (region = await block.evaluate(findOverlayRegion)), { timeout: BLOCK_VISIBLE_TIMEOUT }).not.toBeNull();
	} catch {
		throw new Error(`Route "${route}": data-visual-block "${blockId}" is marked as overlay, but no dialog or popover in it is open`);
	}
	const viewport = page.viewportSize();
	const left = Math.max(0, Math.floor(region.left - BLOCK_MARGIN));
	const top = Math.max(0, Math.floor(region.top - BLOCK_MARGIN));
	const right = Math.min(viewport.width, Math.ceil(region.right + BLOCK_MARGIN));
	const bottom = Math.min(viewport.height, Math.ceil(region.bottom + BLOCK_MARGIN));
	await block.evaluate(hideOutsideBlock);
	try {
		await captureSnapshot(page, fileName, { ...options, clip: { x: left, y: top, width: right - left, height: bottom - top } });
	} finally {
		await page.evaluate(() => window.__restoreOutsideBlock());
	}
}

/** Returns the block's box in page coordinates, which a full-page screenshot clips. */
const findBlockRegion = (block) => {
	const rect = block.getBoundingClientRect();
	return {
		left: rect.left + window.scrollX,
		top: rect.top + window.scrollY,
		right: rect.right + window.scrollX,
		bottom: rect.bottom + window.scrollY,
		pageWidth: document.documentElement.scrollWidth,
		pageHeight: document.documentElement.scrollHeight,
	};
};

/**
 * Captures the block widened by the margin and kept inside the page. A full-page screenshot also covers
 * blocks taller than the viewport.
 */
async function captureBlock(page, block, fileName, options) {
	const region = await block.evaluate(findBlockRegion);
	const left = Math.max(0, Math.floor(region.left - BLOCK_MARGIN));
	const top = Math.max(0, Math.floor(region.top - BLOCK_MARGIN));
	const right = Math.min(region.pageWidth, Math.ceil(region.right + BLOCK_MARGIN));
	const bottom = Math.min(region.pageHeight, Math.ceil(region.bottom + BLOCK_MARGIN));
	await block.evaluate(hideOutsideBlock);
	try {
		await captureSnapshot(page, fileName, { ...options, fullPage: true, clip: { x: left, y: top, width: right - left, height: bottom - top } });
	} finally {
		await page.evaluate(() => window.__restoreOutsideBlock());
	}
}

/** Captures one screenshot per block id and fails on blocks that stay invisible or zero-sized. */
async function captureBlocks(page, route, blockIds, snapshotName, suffix, options) {
	for (const blockId of blockIds) {
		const block = page.locator(`[data-visual-block="${blockId}"]`);
		if ((await block.getAttribute(OVERLAY_ATTRIBUTE)) !== null) {
			await captureOverlay(page, block, route, blockId, `${snapshotName}--${blockId}${suffix}.png`, options);
			continue;
		}
		try {
			/* Playwright's `visible` requires a non-empty bounding box, so this covers zero-size blocks
			   as well. Waiting instead of measuring once matters after a viewport change: components can
			   report a zero height for a moment while they re-layout. */
			await block.waitFor({ state: 'visible', timeout: BLOCK_VISIBLE_TIMEOUT });
		} catch {
			throw new Error(
				`Route "${route}": data-visual-block "${blockId}" is not visible or has zero size${suffix ? ` at ${NARROW_VIEWPORT.width}px viewport width` : ''}`,
			);
		}
		await block.evaluate(snapToWholePixel);
		await captureBlock(page, block, `${snapshotName}--${blockId}${suffix}.png`, options);
	}
}

ROUTES.forEach((options, route) => {
	// Skip unnecessary snapshot tests
	if (options?.snapshot?.skip === true) {
		return;
	}
	test(`snapshot for ${route}`, async ({ page }) => {
		const hideMenusParam = `${route.includes('?') ? '&' : '?'}hideMenus`;
		await page.goto(`/#${route}${hideMenusParam}`);
		await page.waitForLoadState('networkidle');
		await page.waitForSelector('.loading', { state: 'hidden' });
		await page.addStyleTag({
			content: `
				* {
					transition: none !important;
					animation: none !important;
				}
			`,
		});
		if (options?.snapshot?.viewportSize) {
			await page.setViewportSize(options?.snapshot?.viewportSize);
		}
		if (options?.snapshot?.waitForTimeout) {
			await page.waitForTimeout(options?.snapshot?.waitForTimeout);
		}
		if (options?.snapshot?.emulateMedia) {
			await page.emulateMedia(options.snapshot.emulateMedia);
		}
		if (options?.snapshot?.interact) {
			await options.snapshot.interact(page);
		}

		/* A readable file name, e.g. `button-basic` for `button/basic` – the reporter derives the same name from
		   the test title to match baseline files, so both sides share the one function. */
		const snapshotName = routeToSnapshotName(route);

		const SNAPSHOT_OPTIONS = {
			...DEFAULT_SNAPSHOT_OPTIONS,
			...options?.snapshot?.options,
		};
		const { fullPage: _fullPage, ...ELEMENT_SNAPSHOT_OPTIONS } = SNAPSHOT_OPTIONS; // fullPage is not allowed for element screenshots

		if (options?.snapshot?.forceFullPage === true) {
			await captureSnapshot(page, `${snapshotName}.png`, SNAPSHOT_OPTIONS);
			return; // Whole-page routes have no blocks, so there is nothing to capture at narrow width either.
		}

		const blockIds = await readBlockIds(page, BLOCK_SELECTOR);

		if (blockIds.length === 0) {
			/* The page may render only skipped blocks when all of them depend on theme-exclusive variants
			   the active theme does not provide (see SKIPPED_SELECTOR). That is a correct state – the route
			   has nothing to capture for this theme – so the route is skipped instead of failing. A page
			   without any marker at all means the sample forgot to declare its blocks and stays an error. */
			if ((await page.locator(SKIPPED_SELECTOR).count()) > 0) {
				test.skip(true, `Route "${route}" renders only skipped blocks for this theme – nothing to capture.`);
			}
			throw new Error(
				`Route "${route}": no data-visual-block containers found. Mark the sample's variant blocks with data-visual-block (see SampleBlock) or set snapshot.forceFullPage in sample-app.routes.js.`,
			);
		}

		const seenBlockIds = new Set();
		for (const blockId of blockIds) {
			if (!blockId || !BLOCK_ID_PATTERN.test(blockId) || blockId.length > MAX_BLOCK_ID_LENGTH) {
				throw new Error(`Route "${route}": invalid data-visual-block id "${blockId}" (must be kebab-case, max. ${MAX_BLOCK_ID_LENGTH} characters)`);
			}
			if (seenBlockIds.has(blockId)) {
				throw new Error(`Route "${route}": duplicate data-visual-block id "${blockId}"`);
			}
			seenBlockIds.add(blockId);
		}

		await captureBlocks(page, route, blockIds, snapshotName, '', ELEMENT_SNAPSHOT_OPTIONS);

		// Reflow pass – runs last because it changes the viewport for the rest of the test.
		const narrowBlockIds = await readBlockIds(page, NARROW_SELECTOR);
		if (narrowBlockIds.length > 0) {
			await page.setViewportSize(NARROW_VIEWPORT);
			await captureBlocks(page, route, narrowBlockIds, snapshotName, `-${NARROW_VIEWPORT.width}`, ELEMENT_SNAPSHOT_OPTIONS);
		}
	});
});
