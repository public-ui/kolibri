import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeString } from './helpers/normalizers';

/**
 * Defines the value for the aria-label attribute, decoupled from the visible label. A set value
 * must contain the visible label; see the button ADR (https://github.com/public-ui/kolibri/discussions/9307).
 */
export type AriaLabelPropType = string;

export type AriaLabelProp = SimpleProp<'ariaLabel', AriaLabelPropType>;
export const ariaLabelProp = createPropDefinition<AriaLabelProp>('ariaLabel', '', normalizeString);
