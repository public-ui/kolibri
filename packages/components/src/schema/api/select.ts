import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import {
	accessKeyProp,
	horizontalIconsProp,
	listValueProp,
	multipleProp,
	optionsWithOptgroupProp,
	requiredProp,
	rowsProp,
	shortKeyProp,
	tabIndexProp,
	variantProp,
} from '../props';
import type { FormFieldBaseStates } from './form-field';
import { formFieldBasePropsConfig } from './form-field';

export const selectPropsConfig = {
	required: [...formFieldBasePropsConfig.required],
	optional: [
		...formFieldBasePropsConfig.optional,
		accessKeyProp,
		horizontalIconsProp,
		listValueProp,
		multipleProp,
		optionsWithOptgroupProp,
		requiredProp,
		rowsProp,
		shortKeyProp,
		tabIndexProp,
		variantProp,
	],
} as const satisfies PropsConfigShape;

export type SelectApi = ApiFromConfig<typeof selectPropsConfig, { States: FormFieldBaseStates }>;
