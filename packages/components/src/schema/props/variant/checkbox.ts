import type { SimpleProp } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import { normalizeString } from '../helpers/normalizers';

export const inputCheckboxVariantOptions = ['button', 'default', 'switch'] as const;
/**
 * Defines the variant for presenting the input-checkbox component.
 */
export type InputCheckboxVariantPropType = (typeof inputCheckboxVariantOptions)[number];

/**
 * Variant prop of `kol-input-checkbox`
 *
 * Description:
 * Presents the checkbox as box (`default`), as switch (`switch`) or as toggle button (`button`).
 */
export type CheckboxVariantProp = SimpleProp<'variant', InputCheckboxVariantPropType>;
export const checkboxVariantProp = createPropDefinition<CheckboxVariantProp>('variant', 'default', (value: unknown) => {
	const str = normalizeString(value);
	if (inputCheckboxVariantOptions.includes(str as InputCheckboxVariantPropType)) {
		return str as InputCheckboxVariantPropType;
	}
	throw new Error(`Invalid checkbox variant: ${str}`);
});
