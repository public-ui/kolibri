import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

/**
 * Defines whether the element shows a settings menu.
 */
export type HasSettingsMenuPropType = boolean;

/**
 * Whether a component shows its settings menu (e.g. the column settings of a table).
 */
export type HasSettingsMenuProp = SimpleProp<'hasSettingsMenu', HasSettingsMenuPropType>;
export const hasSettingsMenuProp = createPropDefinition<HasSettingsMenuProp>('hasSettingsMenu', false, normalizeBoolean);
