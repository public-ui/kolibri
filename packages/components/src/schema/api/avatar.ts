import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import { colorProp, labelProp, srcProp } from '../props';

export const avatarPropsConfig = {
	optional: [colorProp, srcProp],
	required: [labelProp],
} as const satisfies PropsConfigShape;

export type AvatarApi = ApiFromConfig<typeof avatarPropsConfig, { States: { initials: string } }>;
