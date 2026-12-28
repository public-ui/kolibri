import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeNumberType } from './helpers/normalizers';

/**
 * Current page of a pagination.
 */
export type PagePropType = number;

/**
 * Page prop of `kol-pagination`
 *
 * Description:
 * The current page, starting at 1. The pagination clamps it to the available pages.
 */
export type PageProp = SimpleProp<'page', PagePropType>;
export const pageProp = createPropDefinition<PageProp>('page', 0, normalizeNumberType);
