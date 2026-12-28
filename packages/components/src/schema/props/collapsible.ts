import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/**
 * Defines if navigation nodes can be collapsed or not.
 */
export type CollapsiblePropType = boolean;

/**
 * Whether the entries with children of a navigation show their expand and collapse icons and their
 * `aria-expanded`/`aria-controls` state (kol-nav). The children toggle on click either way.
 */
export type CollapsibleProp = SimpleProp<'collapsible', CollapsiblePropType>;
export const collapsibleProp = createPropDefinition<CollapsibleProp>('collapsible', true, normalizeBoolean);
