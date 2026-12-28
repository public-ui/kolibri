import { expect } from '@playwright/test';
import type { E2EPage } from '@stencil/playwright';
import { test } from '@stencil/playwright';

import { setContentWithRetry } from './utils/setContentWithRetry';

/** Serializes the host and its shadow tree, one node per line, with sorted attributes and stable ids. */
const serializeHost = (page: E2EPage, tag: string): Promise<string> =>
	page.locator(tag).evaluate((host: Element) => {
		const lines: string[] = [];
		const walk = (node: Node, depth: number): void => {
			const indent = '  '.repeat(depth);
			if (node.nodeType === Node.TEXT_NODE) {
				const text = node.textContent?.trim();
				if (text) lines.push(`${indent}${text}`);
			} else if (node instanceof Element) {
				const attributes = Array.from(node.attributes)
					// Stencil marks a hydrated host with a class of its own.
					.filter(({ name }) => !(node === host && name === 'class'))
					.map(({ name, value }) => ` ${name}="${value}"`)
					.sort()
					.join('');
				lines.push(`${indent}<${node.localName}${attributes}>`);
				const children = node.shadowRoot ? node.shadowRoot.childNodes : node.childNodes;
				children.forEach((child) => walk(child, depth + 1));
			}
		};
		walk(host, 0);
		return `${lines.join('\n').replace(/\b(control|heading)-[0-9a-z]+\b/g, '$1-nonce')}\n`;
	});

const propsToLabel = (props: object): string =>
	Object.entries(props)
		.map(([key, value]) => `${key}=${JSON.stringify(value)}`)
		.join(' ');

/**
 * Pins the rendered DOM of a component per prop variant. Each variant is rendered twice: with the props
 * assigned before the element is attached, and right after it (before its first render). Both must
 * produce the same DOM without a console error (#11449).
 *
 * Update the snapshots with `playwright test --update-snapshots`.
 */
export const testDomSnapshots = (tag: string, propVariants: object[]): void => {
	test.describe(`${tag} DOM snapshot`, () => {
		propVariants.forEach((props, index) => {
			for (const assign of ['before attaching', 'before the first render'] as const) {
				test(`renders ${propsToLabel(props)}, props assigned ${assign}`, async ({ page }) => {
					const errors: string[] = [];
					page.on('console', (message) => {
						if (message.type() === 'error') errors.push(message.text());
					});
					await setContentWithRetry(page, '<div></div>');

					await page.evaluate(
						({ assignFirst, props, tag }) => {
							const element = document.createElement(tag);
							if (assignFirst) Object.assign(element, props);
							document.body.appendChild(element);
							if (!assignFirst) Object.assign(element, props);
						},
						{ assignFirst: assign === 'before attaching', props, tag },
					);
					await page.waitForChanges();

					await expect.poll(() => page.locator(tag).evaluate((element) => element.shadowRoot !== null)).toBe(true);
					expect(await serializeHost(page, tag)).toMatchSnapshot(`variant-${index + 1}.txt`);
					expect(errors).toEqual([]);
				});
			}
		});
	});
};
