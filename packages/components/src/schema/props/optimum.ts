import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeNumber } from './helpers/normalizers';

/**
 * Value considered optimal for the meter.
 */
export type OptimumPropType = number;

export type OptimumProp = SimpleProp<'optimum', OptimumPropType>;
export const optimumProp = createPropDefinition<OptimumProp>('optimum', 0, normalizeNumber);
