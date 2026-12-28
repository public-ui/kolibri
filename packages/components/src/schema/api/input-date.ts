import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import {
	accessKeyProp,
	autoCompleteProp,
	dateMaxProp,
	dateMinProp,
	dateTypeProp,
	dateValueProp,
	horizontalIconsProp,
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

export const inputDatePropsConfig = {
	required: [...formFieldBasePropsConfig.required],
	optional: [
		...formFieldBasePropsConfig.optional,
		accessKeyProp,
		autoCompleteProp,
		dateMaxProp,
		dateMinProp,
		dateTypeProp,
		dateValueProp,
		horizontalIconsProp,
		readOnlyProp,
		requiredProp,
		shortKeyProp,
		smartButtonProp,
		stepProp,
		suggestionsProp,
		variantProp,
	],
} as const satisfies PropsConfigShape;

export type InputDateApi = ApiFromConfig<typeof inputDatePropsConfig, { States: FormFieldBaseStates }>;
