import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeString } from './helpers/normalizers';

/* types */
export type AriaDescriptionPropType = string;

/**
 * Defines the value for the aria-description attribute.
 */
export type PropAriaDescription = {
	ariaDescription: AriaDescriptionPropType;
};

export type AriaDescriptionProp = SimpleProp<'ariaDescription', AriaDescriptionPropType>;
export const ariaDescriptionProp = createPropDefinition<AriaDescriptionProp>('ariaDescription', '', normalizeString);
