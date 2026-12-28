import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import {
	accessKeyProp,
	autoCompleteProp,
	horizontalIconsProp,
	numberMaxProp,
	numberMinProp,
	numberValueProp,
	placeholderProp,
	readOnlyProp,
	requiredProp,
	shortKeyProp,
	smartButtonProp,
	stepProp,
	suggestionsProp,
	variantProp,
} from '../props';
import type { FormFieldBaseStates } from './form-field';
import { formFieldBasePropsConfig } from './form-field';

export const inputNumberPropsConfig = {
	required: [...formFieldBasePropsConfig.required],
	optional: [
		...formFieldBasePropsConfig.optional,
		accessKeyProp,
		autoCompleteProp,
		horizontalIconsProp,
		numberMaxProp,
		numberMinProp,
		numberValueProp,
		placeholderProp,
		readOnlyProp,
		requiredProp,
		shortKeyProp,
		smartButtonProp,
		stepProp,
		suggestionsProp,
		variantProp,
	],
} as const satisfies PropsConfigShape;

export type InputNumberApi = ApiFromConfig<typeof inputNumberPropsConfig, { States: FormFieldBaseStates }>;
