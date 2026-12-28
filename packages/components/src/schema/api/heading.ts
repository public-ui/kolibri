import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import { labelWithExpertSlotProp, levelProp, secondaryHeadlineProp } from '../props';

export const headingPropsConfig = {
	optional: [levelProp, secondaryHeadlineProp],
	required: [labelWithExpertSlotProp],
} as const satisfies PropsConfigShape;

export type HeadingApi = ApiFromConfig<typeof headingPropsConfig>;
