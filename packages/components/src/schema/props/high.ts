import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeNumber } from './helpers/normalizers';

/**
 * Lower bound of the high range of the meter.
 */
export type HighPropType = number;

export type HighProp = SimpleProp<'high', HighPropType>;
export const highProp = createPropDefinition<HighProp>('high', 0, normalizeNumber);
