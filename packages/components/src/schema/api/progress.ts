import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import { clampedNumberValueProp, labelLangSegmentsProp, maxProp, progressVariantProp, unitProp } from '../props';

export const progressPropsConfig = {
	optional: [labelLangSegmentsProp, progressVariantProp, unitProp],
	required: [clampedNumberValueProp, maxProp],
} as const satisfies PropsConfigShape;

export type ProgressApi = ApiFromConfig<typeof progressPropsConfig, { States: { liveValue: number } }>;
