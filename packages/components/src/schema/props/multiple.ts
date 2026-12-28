import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/**
 * Makes the input accept multiple inputs.
 */
export type MultiplePropType = boolean;

/**
 * Multiple prop for form fields
 *
 * Description:
 * Allows more than one value, e.g. a comma separated list of email addresses.
 *
 * @see https://html.spec.whatwg.org/multipage/input.html#attr-input-multiple
 */
export type MultipleProp = SimpleProp<'multiple', MultiplePropType>;
export const multipleProp = createPropDefinition<MultipleProp>('multiple', false, normalizeBoolean);
