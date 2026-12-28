import type { Callback } from '../../enums/callback';
import type { EventValueOrEventCallback } from '../../types/callbacks';
import { createCallbacksPropDefinition } from '../helpers/factory';

/* types */
export type LinkOnCallbacksPropType = {
	[Callback.onClick]?: EventValueOrEventCallback<Event, string>;
};

/**
 * Defines the callback functions for links.
 */
export type PropLinkOnCallbacks = {
	on: LinkOnCallbacksPropType;
};

export const linkCallbacksProp = createCallbacksPropDefinition<LinkOnCallbacksPropType>();
