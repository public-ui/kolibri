import type { SimpleProp } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import { normalizeString } from '../helpers/normalizers';

/**
 * Current value of a form control whose native control holds a string.
 */
export type StringValuePropType = string;

/**
 * Value prop for text-based form fields
 *
 * Description:
 * The current value of a form field whose native control holds a string, e.g. a color or text
 * input.
 */
export type StringValueProp = SimpleProp<'value', StringValuePropType>;
// The default is `undefined` (not `''` like other string props): a field without a preset value
// takes its initial value from the native control (e.g. `#000000` for a color input), which
// requires "not set" to stay distinguishable from an empty value.
export const stringValueProp = createPropDefinition<StringValueProp>('value', undefined, normalizeString);
