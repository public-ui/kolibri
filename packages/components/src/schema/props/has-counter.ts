import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/**
 * Shows the character count on the lower border of the input.
 */
export type HasCounterPropType = boolean;

/**
 * Has counter prop for text-based form fields
 *
 * Description:
 * Shows the character counter below the control.
 */
export type HasCounterProp = SimpleProp<'hasCounter', HasCounterPropType>;
export const hasCounterProp = createPropDefinition<HasCounterProp>('hasCounter', false, normalizeBoolean);
