import type { Callback } from '../../enums/callback';
import type { EventCallback, EventValueOrEventCallback } from '../../types/callbacks';
import { createCallbacksPropDefinition } from '../helpers/factory';

type InputTypeOnBlur = {
	[Callback.onBlur]?: EventCallback<Event>;
};

type InputTypeOnClick = {
	[Callback.onClick]?: EventCallback<Event>;
};

type InputTypeOnChange = {
	[Callback.onChange]?: EventValueOrEventCallback<Event, unknown>;
};

type InputTypeOnFocus = {
	[Callback.onFocus]?: EventCallback<Event>;
};

type InputTypeOnInput = {
	[Callback.onInput]?: EventValueOrEventCallback<Event, unknown>;
};

type InputTypeOnKeyDown = {
	[Callback.onKeyDown]?: EventCallback<KeyboardEvent>;
};

export type InputTypeOnDefault = InputTypeOnBlur & InputTypeOnClick & InputTypeOnChange & InputTypeOnFocus & InputTypeOnInput & InputTypeOnKeyDown;

/**
 * Callbacks prop (`_on`) shared by all form fields. Every field declares the same
 * `InputTypeOnDefault`; the value passed to `onChange` and `onInput` differs per field at runtime.
 */
export const fieldCallbacksProp = createCallbacksPropDefinition<InputTypeOnDefault>();
