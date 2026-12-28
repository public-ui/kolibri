import type { AccessKeyPropType } from '../props/access-key';
import type { ShortKeyPropType } from '../props/short-key';

export const validateAccessAndShortKey = (accessKey?: AccessKeyPropType, shortKey?: ShortKeyPropType) => {
	if (accessKey && shortKey) {
		throw new Error('AccessKey and ShortKey are used. Only one is allowed.');
	}
};
