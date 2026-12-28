import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import { hrefProp, labelLangSegmentsProp, quoteProp, quoteVariantProp } from '../props';

export const quotePropsConfig = {
	optional: [labelLangSegmentsProp, quoteVariantProp],
	required: [hrefProp, quoteProp],
} as const satisfies PropsConfigShape;

export type QuoteApi = ApiFromConfig<typeof quotePropsConfig>;
