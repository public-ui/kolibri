import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/* types */
export type DisabledPropType = boolean;

/**
 * Makes the element not focusable and ignore all events.
 */
export type PropDisabled = {
	disabled: DisabledPropType;
};

export type DisabledProp = SimpleProp<'disabled', DisabledPropType>;
export const disabledProp = createPropDefinition<DisabledProp>('disabled', false, normalizeBoolean);
