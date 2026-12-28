import type { SimpleProp } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import { normalizeBoolean } from '../helpers/normalizers';

/**
 * Shows the loading indicator of the table.
 */
export type TableLoadingPropType = boolean;

/**
 * Whether a component shows its loading state.
 *
 * Shares the key `loading` with `loadingProp`, which is the unrelated lazy-loading hint of embedded
 * content (`'eager' | 'lazy'`) — hence a definition of its own.
 */
export type LoadingStateProp = SimpleProp<'loading', TableLoadingPropType>;
export const loadingStateProp = createPropDefinition<LoadingStateProp>('loading', false, normalizeBoolean);
