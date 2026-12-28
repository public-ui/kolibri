import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/**
 * Shows icons next to the navigation item labels, even when the navigation is not collapsed.
 */
export type HasIconsWhenExpandedPropType = boolean;

/**
 * Whether a navigation shows the entry icons next to the labels, also when it is not compact (kol-nav).
 */
export type HasIconsWhenExpandedProp = SimpleProp<'hasIconsWhenExpanded', HasIconsWhenExpandedPropType>;
export const hasIconsWhenExpandedProp = createPropDefinition<HasIconsWhenExpandedProp>('hasIconsWhenExpanded', false, normalizeBoolean);
