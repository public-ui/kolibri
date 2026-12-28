import {
	accessKeyProp,
	ariaExpandedProp,
	checkboxValueProp,
	checkedProp,
	iconsInputCheckboxProp,
	labelAlignProp,
	requiredProp,
	shortKeyProp,
} from '../../props';
import type { FormFieldBaseStates } from '../form-field/api';
import { formFieldBasePropsConfig } from '../form-field/api';
import type { ApiFromConfig, PropsConfigShape } from '../generic-types';

export const inputSwitchPropsConfig = {
	required: [...formFieldBasePropsConfig.required],
	optional: [
		...formFieldBasePropsConfig.optional,
		accessKeyProp,
		ariaExpandedProp,
		checkboxValueProp,
		checkedProp,
		iconsInputCheckboxProp,
		labelAlignProp,
		requiredProp,
		shortKeyProp,
	],
} as const satisfies PropsConfigShape;

export type InputSwitchApi = ApiFromConfig<typeof inputSwitchPropsConfig, { States: FormFieldBaseStates }>;
