import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/**
 * Hides the message but leaves it in the DOM for the input's aria-describedby.
 */
export type HideMsgPropType = boolean;

/**
 * Hide message prop for form fields
 *
 * Description:
 * Hides the validation message of a form field visually. The field still marks itself invalid.
 */
export type HideMsgProp = SimpleProp<'hideMsg', HideMsgPropType>;
export const hideMsgProp = createPropDefinition<HideMsgProp>('hideMsg', false, normalizeBoolean);
