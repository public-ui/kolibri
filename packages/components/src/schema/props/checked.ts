import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/**
 * Defines whether the checkbox is checked or not. Can be read and written.
 */
export type CheckedPropType = boolean;

/**
 * Checked prop of `kol-input-checkbox`
 *
 * Description:
 * Whether the checkbox is checked. The field writes it back when the user toggles the checkbox.
 */
export type CheckedProp = SimpleProp<'checked', CheckedPropType>;
export const checkedProp = createPropDefinition<CheckedProp>('checked', false, normalizeBoolean);
