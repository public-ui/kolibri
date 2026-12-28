import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import { allowMarkdownProp, badgeTextProp, hideLabelProp, iconsProp, labelLangSegmentsProp } from '../props';

export const spanPropsConfig = {
	required: [labelLangSegmentsProp],
	optional: [allowMarkdownProp, badgeTextProp, hideLabelProp, iconsProp],
} as const satisfies PropsConfigShape;

export type SpanApi = ApiFromConfig<typeof spanPropsConfig>;
