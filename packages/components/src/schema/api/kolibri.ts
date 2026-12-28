import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import { kolibriColorProp, labeledProp } from '../props';

export const kolibriPropsConfig = {
	optional: [kolibriColorProp, labeledProp],
} as const satisfies PropsConfigShape;

export type KolibriApi = ApiFromConfig<typeof kolibriPropsConfig>;
