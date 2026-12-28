import type { Stringified } from '../../types/common';
import type { Prop } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import type { AnyIconFontClass } from './icons';

export type InputCheckboxIconsProp =
	| {
			checked: AnyIconFontClass;
			indeterminate?: AnyIconFontClass;
			unchecked?: AnyIconFontClass;
	  }
	| {
			checked?: AnyIconFontClass;
			indeterminate: AnyIconFontClass;
			unchecked?: AnyIconFontClass;
	  }
	| {
			checked?: AnyIconFontClass;
			indeterminate?: AnyIconFontClass;
			unchecked: AnyIconFontClass;
	  };

export type InputCheckboxIconsState = {
	checked: AnyIconFontClass;
	indeterminate: AnyIconFontClass;
	unchecked: AnyIconFontClass;
};

export type InputCheckboxIconsPropType = Stringified<InputCheckboxIconsProp>;

const iconKeys = ['checked', 'indeterminate', 'unchecked'] as const;

const isIconClass = (value: unknown): boolean => typeof value === 'string' && value.length > 0;

/**
 * Icons prop of `kol-input-checkbox`
 *
 * Description:
 * Icon classes of the three checkbox states. A value sets at least one of them; the field merges it
 * into the icons it already has, so the other states keep their icons.
 *
 * Only an object is accepted: a JSON string is rejected.
 */
export type CheckboxIconsProp = Prop<'icons', InputCheckboxIconsPropType, Partial<InputCheckboxIconsState>>;
export const checkboxIconsProp = createPropDefinition<CheckboxIconsProp>(
	'icons',
	{
		checked: 'kolicon-check',
		indeterminate: 'kolicon-minus',
		unchecked: 'kolicon-cross',
	},
	(value: unknown) => {
		if (typeof value === 'object' && value !== null && iconKeys.some((key) => isIconClass((value as Record<string, unknown>)[key]))) {
			return value as InputCheckboxIconsProp;
		}
		throw new Error('Expected an object with at least one icon class of checked, indeterminate or unchecked');
	},
);
