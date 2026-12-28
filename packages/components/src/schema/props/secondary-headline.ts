import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeString } from './helpers/normalizers';

/**
 * Second line of a heading.
 */
export type SecondaryHeadlinePropType = string;

export type SecondaryHeadlineProp = SimpleProp<'secondaryHeadline', SecondaryHeadlinePropType>;
export const secondaryHeadlineProp = createPropDefinition<SecondaryHeadlineProp>('secondaryHeadline', '', normalizeString);
