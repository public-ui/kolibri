import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/**
 * Defines whether the component shows its label.
 */
export type LabeledPropType = boolean;

/**
 * Whether the KoliBri logo shows its label (kol-kolibri).
 */
export type LabeledProp = SimpleProp<'labeled', LabeledPropType>;
export const labeledProp = createPropDefinition<LabeledProp>('labeled', true, normalizeBoolean);
