import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import {
	accessKeyProp,
	hasClearButtonProp,
	horizontalIconsProp,
	placeholderProp,
	requiredProp,
	shortKeyProp,
	stringValueProp,
	suggestionsProp,
	variantProp,
} from '../props';
import type { FormFieldBaseStates } from './form-field';
import { formFieldBasePropsConfig } from './form-field';

export const comboboxPropsConfig = {
	required: [...formFieldBasePropsConfig.required, suggestionsProp],
	optional: [
		...formFieldBasePropsConfig.optional,
		accessKeyProp,
		hasClearButtonProp,
		horizontalIconsProp,
		placeholderProp,
		requiredProp,
		shortKeyProp,
		stringValueProp,
		variantProp,
	],
} as const satisfies PropsConfigShape;

export type ComboboxApi = ApiFromConfig<typeof comboboxPropsConfig, { States: FormFieldBaseStates }>;
