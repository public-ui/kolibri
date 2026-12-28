import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeString } from './helpers/normalizers';

/* types */
export type IdPropType = string;

/**
 * Defines the internal ID of the primary component element.
 * @deprecated Will be removed in the next major version.
 */
export type PropId = {
	id: IdPropType;
};

export type IdProp = SimpleProp<'id', IdPropType>;

export const idProp = createPropDefinition<IdProp>('id', '', normalizeString);
