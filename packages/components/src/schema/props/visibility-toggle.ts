import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/**
 * Activates the show password button.
 */
export type VisibilityTogglePropType = boolean;

/**
 * Visibility toggle prop of the password input
 *
 * Description:
 * Shows a button that switches the password between hidden and visible.
 */
export type VisibilityToggleProp = SimpleProp<'visibilityToggle', VisibilityTogglePropType>;
export const visibilityToggleProp = createPropDefinition<VisibilityToggleProp>('visibilityToggle', false, normalizeBoolean);
