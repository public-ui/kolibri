import type { ApiFromConfig, PropsConfigShape } from '../generic-types';
import { spellCheckProp, suggestionsProp, textTypeProp } from '../props';
import type { FormFieldBaseStates } from './form-field';
import { textInputBasePropsConfig } from './text-input';

export const inputTextPropsConfig = {
	required: [...textInputBasePropsConfig.required],
	optional: [...textInputBasePropsConfig.optional, spellCheckProp, suggestionsProp, textTypeProp],
} as const satisfies PropsConfigShape;

export type InputTextApi = ApiFromConfig<typeof inputTextPropsConfig, { States: FormFieldBaseStates }>;
