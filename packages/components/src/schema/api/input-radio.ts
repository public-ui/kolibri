import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import { radioOptionsProp, radioOrientationProp, requiredProp, singleValueProp, variantProp } from '../props';
import type { FormFieldBaseStates } from './form-field';
import { formFieldBasePropsConfig } from './form-field';

export const inputRadioPropsConfig = {
	required: [...formFieldBasePropsConfig.required],
	optional: [...formFieldBasePropsConfig.optional, radioOptionsProp, radioOrientationProp, requiredProp, singleValueProp, variantProp],
} as const satisfies PropsConfigShape;

export type InputRadioApi = ApiFromConfig<typeof inputRadioPropsConfig, { States: FormFieldBaseStates }>;
