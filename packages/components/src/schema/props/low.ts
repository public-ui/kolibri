import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeNumber } from './helpers/normalizers';

/**
 * Upper bound of the low range of the meter.
 */
export type LowPropType = number;

export type LowProp = SimpleProp<'low', LowPropType>;
export const lowProp = createPropDefinition<LowProp>('low', 0, normalizeNumber);
