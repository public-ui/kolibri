import type { Stringified } from '../../types/common';
import type { StencilUnknown } from '../../types/unknown';
import type { Prop } from '../helpers/factory';
import { createOptionsPropDefinition } from '../helpers/options';

// https://html.spec.whatwg.org/multipage/form-elements.html#the-option-element
export type Option<T> = {
	disabled?: boolean;
	label: string | number;
	// selected?: boolean; // wird über den value der *-Komponente gesteuert
	value: T;
};

export type RadioOption<T> = Option<T> & {
	hint?: string;
};

export type Optgroup<T> = {
	disabled?: boolean;
	label: string;
	options: Option<T>[];
};

export type SelectOption<T> = Option<T> | Optgroup<T> | RadioOption<T>;

/**
 * Options the user can choose from.
 */
export type OptionsPropType = Stringified<Option<StencilUnknown>[]>;
/**
 * Options the user can choose from.
 */
export type OptionsWithOptgroupPropType = Stringified<(Option<StencilUnknown> | Optgroup<StencilUnknown>)[]>;
export type RadioOptionsPropType = Stringified<RadioOption<StencilUnknown>[]>;

/** A flat list of options whose `value` may be of any type. */
export type OptionsProp = Prop<'options', OptionsPropType, Option<StencilUnknown>[]>;

export const optionsProp = createOptionsPropDefinition<OptionsProp>();
