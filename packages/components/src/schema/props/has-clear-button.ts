import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/**
 * Shows a button to clear the input.
 */
export type HasClearButtonPropType = boolean;

/**
 * Clear button prop of `kol-combobox` and `kol-single-select`
 *
 * Description:
 * Shows a button that clears the value while the field has one.
 */
export type HasClearButtonProp = SimpleProp<'hasClearButton', HasClearButtonPropType>;
export const hasClearButtonProp = createPropDefinition<HasClearButtonProp>('hasClearButton', true, normalizeBoolean);
