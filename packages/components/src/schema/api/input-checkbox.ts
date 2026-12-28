import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import {
	accessKeyProp,
	checkboxIconsProp,
	checkboxValueProp,
	checkboxVariantProp,
	checkedProp,
	indeterminateProp,
	labelAlignProp,
	requiredProp,
	shortKeyProp,
} from '../props';
import type { FormFieldBaseStates } from './form-field';
import { formFieldBasePropsConfig } from './form-field';

export const inputCheckboxPropsConfig = {
	required: [...formFieldBasePropsConfig.required],
	optional: [
		...formFieldBasePropsConfig.optional,
		accessKeyProp,
		checkboxIconsProp,
		checkboxValueProp,
		checkboxVariantProp,
		checkedProp,
		indeterminateProp,
		labelAlignProp,
		requiredProp,
		shortKeyProp,
	],
} as const satisfies PropsConfigShape;

export type InputCheckboxApi = ApiFromConfig<typeof inputCheckboxPropsConfig, { States: FormFieldBaseStates }>;
