import type { SimpleProp } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import { normalizeNumber } from '../helpers/normalizers';

/**
 * Smallest value of the range.
 */
export type MinPropType = number;

export type MinProp = SimpleProp<'min', MinPropType>;
export const minProp = createPropDefinition<MinProp>('min', 0, normalizeNumber);
