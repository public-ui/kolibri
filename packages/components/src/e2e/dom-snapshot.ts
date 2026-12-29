import { expect } from '@playwright/test';
import type { E2EPage } from '@stencil/playwright';
import { test } from '@stencil/playwright';

import { setContentWithRetry } from './utils/setContentWithRetry';

/**
 * Mounts the element, assigns the props before or right after attaching it, and returns the element with
 * its shadow tree as an indented outline: one node per line, without closing tags.
 */
const renderDom = async (page: E2EPage, tag: string, props: object, assign: 'before' | 'after'): Promise<string> => {
	await page.evaluate(
		({ assign, props, tag }) => {
			const element = document.createElement(tag);
			if (assign === 'before') Object.assign(element, props);
			document.body.replaceChildren(element);
			if (assign === 'after') Object.assign(element, props);
		},
		{ assign, props, tag },
	);
	await expect(page.locator(`${tag}.hydrated[data-themed]`)).toBeAttached();
	const outline = await page.locator(tag).evaluate((host) => {
		const linesOf = (node: Node, depth: number): string[] => {
			const indent = '  '.repeat(depth);
			if (!(node instanceof Element)) {
				const text = node.textContent?.trim();
				return text ? [`${indent}${text}`] : [];
			}
			const attributes = Array.from(node.attributes, ({ name, value }) => ` ${name}="${value}"`).join('');
			const children = Array.from((node.shadowRoot ?? node).childNodes);
			return [`${indent}<${node.localName}${attributes}>`, ...children.flatMap((child) => linesOf(child, depth + 1))];
		};
		return linesOf(host, 0).join('\n');
	});
	return outline.replace(/(-(?:control|heading))-[0-9a-f]+"/g, '$1-nonce"');
};

/**
 * Pins the DOM of an element whose decorated base class the spec transpiler of Stencil cannot merge;
 * every other element uses `executeSnapshotTests`. Props assigned right after attaching, before the
 * first render, must produce the same DOM (#11449).
 */
export const testDomSnapshots = (tag: string, propVariants: object[]): void => {
	test(`${tag} DOM snapshot`, async ({ page }) => {
		const errors: string[] = [];
		page.on('console', (message) => {
			if (message.type() === 'error') errors.push(message.text());
		});
		await setContentWithRetry(page, '<div></div>');

		const sections: string[] = [];
		for (const props of propVariants) {
			const dom = await renderDom(page, tag, props, 'before');
			expect(await renderDom(page, tag, props, 'after')).toBe(dom);
			sections.push(`# ${JSON.stringify(props)}\n${dom}\n`);
		}

		expect(sections.join('\n')).toMatchSnapshot(`${tag}.txt`);
		expect(errors).toEqual([]);
	});
};
