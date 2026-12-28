import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeString } from './helpers/normalizers';

/* types */
/**
 * Defines which elements are being controlled. (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-controls)
 */
export type AriaControlsPropType = string;

export type PropAriaControls = {
	ariaControls: AriaControlsPropType;
};

export type AriaControlsProp = SimpleProp<'ariaControls', AriaControlsPropType>;
export const ariaControlsProp = createPropDefinition<AriaControlsProp>('ariaControls', '', normalizeString);
