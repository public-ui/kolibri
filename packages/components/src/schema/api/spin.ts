import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import { labelProp, showProp, spinVariantProp } from '../props';

export const spinPropsConfig = {
	optional: [labelProp, showProp, spinVariantProp],
} as const satisfies PropsConfigShape;

export type SpinApi = ApiFromConfig<typeof spinPropsConfig>;
