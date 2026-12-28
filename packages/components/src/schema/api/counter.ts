import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import { hasCounterProp, maxLengthBehaviorProp, maxLengthProp } from '../props';

export const counterPropsConfig = {
	optional: [hasCounterProp, maxLengthBehaviorProp, maxLengthProp],
} as const satisfies PropsConfigShape;

export type CounterApi = ApiFromConfig<typeof counterPropsConfig>;
