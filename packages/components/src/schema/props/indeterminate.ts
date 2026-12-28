import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/**
 * Puts the checkbox in the indeterminate state, does not change the value of _checked.
 */
export type IndeterminatePropType = boolean;

/**
 * Indeterminate prop of `kol-input-checkbox`
 *
 * Description:
 * Shows the mixed state, e.g. for a "select all" checkbox of a partial selection. It does not change
 * `checked`; the field clears it when the user toggles the checkbox.
 */
export type IndeterminateProp = SimpleProp<'indeterminate', IndeterminatePropType>;
export const indeterminateProp = createPropDefinition<IndeterminateProp>('indeterminate', false, normalizeBoolean);
