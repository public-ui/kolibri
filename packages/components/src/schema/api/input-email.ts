import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import { multipleProp, suggestionsProp } from '../props';
import type { FormFieldBaseStates } from './form-field';
import { textInputBasePropsConfig } from './text-input';

export const inputEmailPropsConfig = {
	required: [...textInputBasePropsConfig.required],
	optional: [...textInputBasePropsConfig.optional, multipleProp, suggestionsProp],
} as const satisfies PropsConfigShape;

export type InputEmailApi = ApiFromConfig<typeof inputEmailPropsConfig, { States: FormFieldBaseStates }>;
