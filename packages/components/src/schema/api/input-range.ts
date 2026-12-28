import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import {
	accessKeyProp,
	autoCompleteProp,
	horizontalIconsProp,
	numberMaxProp,
	numberMinProp,
	numberValueProp,
	shortKeyProp,
	stepProp,
	suggestionsProp,
	variantProp,
} from '../props';
import type { FormFieldBaseStates } from './form-field';
import { formFieldBasePropsConfig } from './form-field';

export const inputRangePropsConfig = {
	required: [...formFieldBasePropsConfig.required],
	optional: [
		...formFieldBasePropsConfig.optional,
		accessKeyProp,
		autoCompleteProp,
		horizontalIconsProp,
		numberMaxProp,
		numberMinProp,
		numberValueProp,
		shortKeyProp,
		stepProp,
		suggestionsProp,
		variantProp,
	],
} as const satisfies PropsConfigShape;

export type InputRangeApi = ApiFromConfig<typeof inputRangePropsConfig, { States: FormFieldBaseStates }>;
