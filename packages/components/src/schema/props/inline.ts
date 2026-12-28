import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeBoolean } from './helpers/normalizers';

export type InlinePropType = boolean;

/**
 * Renders the component inline so it aligns with surrounding text without enforcing a minimum height.
 */
export type PropInline = {
	inline: InlinePropType;
};

export type InlineProp = SimpleProp<'inline', InlinePropType>;
export const inlineProp = createPropDefinition<InlineProp>('inline', true, normalizeBoolean);
