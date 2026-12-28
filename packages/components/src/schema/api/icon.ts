import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import { iconsProp, labelDecorativeProp } from '../props';

export const iconPropsConfig = {
	required: [iconsProp, labelDecorativeProp],
} as const satisfies PropsConfigShape;

export type IconApi = ApiFromConfig<typeof iconPropsConfig>;
