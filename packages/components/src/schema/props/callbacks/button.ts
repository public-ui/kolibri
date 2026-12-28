import type { Callback } from '../../enums/callback';
import type { EventCallback, EventValueOrEventCallback } from '../../types/callbacks';
import type { StencilUnknown } from '../../types/unknown';
import { createCallbacksPropDefinition } from '../helpers/factory';

/* types */
export type ButtonCallbacksPropType<T> = {
	[Callback.onClick]?: EventValueOrEventCallback<MouseEvent, T>;
	[Callback.onMouseDown]?: EventCallback<MouseEvent>;
	[Callback.onFocus]?: EventCallback<FocusEvent>;
	[Callback.onBlur]?: EventCallback<FocusEvent>;
};

/**
 * Defines the callback functions for button events.
 */
export type PropButtonCallbacks<T> = {
	on: ButtonCallbacksPropType<T>;
};

export const buttonCallbacksProp = createCallbacksPropDefinition<ButtonCallbacksPropType<StencilUnknown>>();
