import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/**
 * Adjusts the height of the element to its content.
 */
export type AdjustHeightPropType = boolean;

/**
 * Adjust height prop of the textarea
 *
 * Description:
 * Grows the textarea with its content.
 */
export type AdjustHeightProp = SimpleProp<'adjustHeight', AdjustHeightPropType>;
export const adjustHeightProp = createPropDefinition<AdjustHeightProp>('adjustHeight', false, normalizeBoolean);
