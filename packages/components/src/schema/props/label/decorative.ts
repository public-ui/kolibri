import type { SimpleProp } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import { labelHints } from '../helpers/label-hints';
import { normalizeString } from '../helpers/normalizers';
import { isValidLabelDecorative } from '../helpers/validators';
import type { LabelDecorativePropType } from './label';

/** Label prop of an icon, see `LabelDecorativePropType`. */
export type LabelDecorativeProp = SimpleProp<'label', LabelDecorativePropType>;
export const labelDecorativeProp = createPropDefinition<LabelDecorativeProp>('label', undefined, normalizeString, isValidLabelDecorative, {
	hints: labelHints,
});
