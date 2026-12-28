import type { SimpleProp } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import { normalizeString } from '../helpers/normalizers';

export const progressVariantOptions = ['bar', 'cycle'] as const;

export type ProgressVariantType = (typeof progressVariantOptions)[number];

export type ProgressVariantProp = SimpleProp<'variant', ProgressVariantType>;
export const progressVariantProp = createPropDefinition<ProgressVariantProp>(
	'variant',
	'bar',
	(value: unknown) => {
		const str = normalizeString(value);
		if (progressVariantOptions.includes(str as ProgressVariantType)) {
			return str as ProgressVariantType;
		}
		throw new Error(`Invalid progress variant: ${str}`);
	},
	() => true,
);
