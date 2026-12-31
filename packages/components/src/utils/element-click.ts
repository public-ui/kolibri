import { waitForThemed } from './element-themed';

const MAX_WAIT_FRAMES = 3;

/**
 * Delegates click after the component is themed and ready.
 * Waits for the `data-themed` attribute on the host element before invoking the callback.
 *
 * @param host - The Stencil host element
 * @param callback - Async function that triggers click on the desired inner element
 * @throws {Error} If theming times out or the callback fails
 */
export async function delegateClick(host: HTMLElement, callback: () => Promise<void>): Promise<void> {
	try {
		if (!host.hasAttribute('data-themed')) {
			await waitForThemed(host);
		}
		await callback();
	} catch {
		throw new Error(
			`The interactive element inside the KoliBri web component could not be clicked. Try calling the click method on the web component after a short delay again.`,
		);
	}
}

/**
 * Checks whether the given element is currently visible.
 * Uses getBoundingClientRect to reliably detect visibility for all positioning types,
 * including position: fixed, which returns null for offsetParent despite being visible.
 *
 * @param element - The element to check
 */
function isElementVisible(element: HTMLElement): boolean {
	const rect = element.getBoundingClientRect();
	return rect.width > 0 && rect.height > 0;
}

/**
 * Clicks the given element once. An element that is not visible yet gets a few animation frames to
 * appear; after them it is clicked anyway, because a hidden element can be operated as well.
 *
 * @param element - The element to click; without one, e.g. in a disabled radio group, nothing happens
 * @see MAX_WAIT_FRAMES
 */
export async function setClick(element: HTMLElement | undefined | null): Promise<void> {
	if (!element) {
		return;
	}
	for (let frame = 0; frame < MAX_WAIT_FRAMES && !isElementVisible(element); frame++) {
		await new Promise((r) => requestAnimationFrame(r));
	}
	element.click();
}
