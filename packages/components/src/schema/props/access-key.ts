import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeString } from './helpers/normalizers';

/* types */
export type AccessKeyPropType = string;

/**
 * Defines the key combination that can be used to trigger or focus the component's interactive element.
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/accesskey
 */
export type PropAccessKey = {
	accessKey: AccessKeyPropType;
};

export type AccessKeyProp = SimpleProp<'accessKey', AccessKeyPropType>;
export const accessKeyProp = createPropDefinition<AccessKeyProp>('accessKey', '', normalizeString);
