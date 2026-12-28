import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import { iconClassProp, labelDecorativeProp } from '../props';

export const iconPropsConfig = {
	required: [iconClassProp, labelDecorativeProp],
} as const satisfies PropsConfigShape;

export type IconApi = ApiFromConfig<typeof iconPropsConfig>;
