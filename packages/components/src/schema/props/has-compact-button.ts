import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/**
 * Creates a button below the navigation, that toggles _collapsible. Only available for _orientation="vertical".
 */
export type HasCompactButtonPropType = boolean;

/**
 * Whether a navigation renders a button below it that toggles its compact view (kol-nav).
 */
export type HasCompactButtonProp = SimpleProp<'hasCompactButton', HasCompactButtonPropType>;
export const hasCompactButtonProp = createPropDefinition<HasCompactButtonProp>('hasCompactButton', false, normalizeBoolean);
