import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/**
 * Makes the input element read only.
 */
export type ReadOnlyPropType = boolean;

/**
 * Read-only prop for form fields
 *
 * Description:
 * Makes the value of a form field unchangeable while it stays focusable and is still submitted.
 *
 * @see https://html.spec.whatwg.org/multipage/input.html#attr-input-readonly
 */
export type ReadOnlyProp = SimpleProp<'readOnly', ReadOnlyPropType>;
export const readOnlyProp = createPropDefinition<ReadOnlyProp>('readOnly', false, normalizeBoolean);
