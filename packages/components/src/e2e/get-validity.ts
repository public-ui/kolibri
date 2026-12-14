import { expect } from '@playwright/test';
import { test } from '@stencil/playwright';

import type { ValidityStateSnapshot } from '../schema';
import { setContentWithRetry } from './utils/setContentWithRetry';

/** The keys of a `ValidityStateSnapshot`, sorted. */
const SORTED_VALIDITY_KEYS = [
	'badInput',
	'customError',
	'patternMismatch',
	'rangeOverflow',
	'rangeUnderflow',
	'stepMismatch',
	'tooLong',
	'tooShort',
	'typeMismatch',
	'valid',
	'valueMissing',
];

type GetValidityElement = { getValidity: () => Promise<ValidityStateSnapshot | undefined> } & HTMLElement;

/**
 * Pins that a form field exposes the validity state of its native control as a plain snapshot:
 * every validity flag is present and a valid field reports `valid`.
 */
const testGetValidity = <ElementType extends GetValidityElement>(
	componentName: string,
	{ additionalProperties = '' }: { additionalProperties?: string } = {},
) => {
	test.describe('Validity state', () => {
		test('exposes the validity of the native control', async ({ page }) => {
			await setContentWithRetry(page, `<${componentName} _label="Input" ${additionalProperties}></${componentName}>`);
			await page.waitForChanges();

			const validity = await page.locator(componentName).evaluate((element: ElementType) => element.getValidity());

			expect(Object.keys(validity ?? {}).sort()).toEqual(SORTED_VALIDITY_KEYS);
			expect(validity?.valid).toBe(true);
		});
	});
};

export { testGetValidity };
