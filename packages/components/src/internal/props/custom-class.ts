import type { CustomClassPropType } from '../../schema/props/custom-class';
import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeString } from './helpers/normalizers';
import { isSafeClassName } from './helpers/validators';

export type CustomClassProp = SimpleProp<'customClass', CustomClassPropType>;

/**
 * Validates the normalized custom-class value. An empty string is valid (means no custom class);
 * any non-empty value must be a single safe class name.
 */
function validateCustomClass(value: string): boolean {
	return value === '' || isSafeClassName(value);
}

/**
 * @deprecated Use variant instead. We will remove this prop in v5.
 */
export const customClassProp = createPropDefinition<CustomClassProp>('customClass', '', normalizeString, validateCustomClass);
