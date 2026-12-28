import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import { alignProp } from '../props';

export const popoverPropsConfig = {
	optional: [alignProp],
} as const satisfies PropsConfigShape;

export type PopoverApi = ApiFromConfig<typeof popoverPropsConfig>;
