import {
	accessKeyProp,
	ariaControlsProp,
	ariaExpandedProp,
	checkboxValueProp,
	checkedProp,
	iconsInputCheckboxProp,
	indeterminateProp,
	labelAlignProp,
	requiredProp,
	shortKeyProp,
	variantInputCheckboxProp,
} from '../../props';
import type { FormFieldBaseStates } from '../form-field/api';
import { formFieldBasePropsConfig } from '../form-field/api';
import type { ApiFromConfig, PropsConfigShape } from '../generic-types';

export const checkboxPropsConfig = {
	required: [...formFieldBasePropsConfig.required],
	optional: [
		...formFieldBasePropsConfig.optional,
		accessKeyProp,
		ariaControlsProp,
		ariaExpandedProp,
		checkboxValueProp,
		checkedProp,
		iconsInputCheckboxProp,
		indeterminateProp,
		labelAlignProp,
		requiredProp,
		shortKeyProp,
		variantInputCheckboxProp,
	],
} as const satisfies PropsConfigShape;

export type CheckboxApi = ApiFromConfig<typeof checkboxPropsConfig, { States: FormFieldBaseStates }>;
