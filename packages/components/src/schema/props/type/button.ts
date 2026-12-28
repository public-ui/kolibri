import type { SimpleProp } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import { isEnumOption, normalizeString } from '../helpers/normalizers';

/* types */

export type ButtonTypePropType = 'button' | 'reset' | 'submit';

/**
 * Defines either the type of the component or of the components interactive element.
 */
export type PropButtonType = {
	type: ButtonTypePropType;
};

const BUTTON_TYPE_OPTIONS: readonly ButtonTypePropType[] = ['button', 'reset', 'submit'];

/**
 * Type prop for the interactive element of button-like components.
 *
 * Defaults to `'button'` so a button inside a form never submits it accidentally.
 */
export type ButtonTypeProp = SimpleProp<'type', ButtonTypePropType>;

function normalizeButtonType(value: unknown): ButtonTypePropType {
	const str = normalizeString(value);
	if (isEnumOption(str, BUTTON_TYPE_OPTIONS)) {
		return str;
	}
	throw new Error(`Invalid button type: ${str}`);
}

export const buttonTypeProp = createPropDefinition<ButtonTypeProp>('type', 'button', normalizeButtonType, (v) =>
	(BUTTON_TYPE_OPTIONS as readonly string[]).includes(v),
);
