import type { AriaLabelPropType } from '../../schema/props/aria-label';
import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeString } from './helpers/normalizers';

export type AriaLabelProp = SimpleProp<'ariaLabel', AriaLabelPropType>;
export const ariaLabelProp = createPropDefinition<AriaLabelProp>('ariaLabel', '', normalizeString);
