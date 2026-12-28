import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeString } from './helpers/normalizers';

/* types */
export type ShortKeyPropType = string;

/**
 * Adds a visual short key hint to the component and sets the `aria-keyshortcuts` attribute on the focusable element.
 */
export type PropShortKey = {
	shortKey: ShortKeyPropType;
};

export type ShortKeyProp = SimpleProp<'shortKey', ShortKeyPropType>;
export const shortKeyProp = createPropDefinition<ShortKeyProp>('shortKey', '', normalizeString);
