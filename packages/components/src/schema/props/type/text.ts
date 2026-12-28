import type { SimpleProp } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import { isEnumOption, normalizeString } from '../helpers/normalizers';

export const inputTextTypeOptions = ['text', 'search', 'url', 'tel'] as const;
/**
 * Defines the type of the input-text component.
 */
export type InputTextTypePropType = (typeof inputTextTypeOptions)[number];

/**
 * Type prop of the text input
 *
 * Description:
 * The native input type: `'text'`, `'search'`, `'url'` or `'tel'`. The search type also shows a
 * clear button.
 */
export type TextTypeProp = SimpleProp<'type', InputTextTypePropType>;

function normalizeInputTextType(value: unknown): InputTextTypePropType {
	const str = normalizeString(value);
	if (isEnumOption(str, inputTextTypeOptions)) {
		return str;
	}
	throw new Error(`Invalid input text type: ${str}`);
}

export const textTypeProp = createPropDefinition<TextTypeProp>('type', 'text', normalizeInputTextType);
