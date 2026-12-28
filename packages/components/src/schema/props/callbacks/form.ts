import type { Callback } from '../../enums/callback';
import type { EventCallback } from '../../types/callbacks';
import { createCallbacksPropDefinition } from '../helpers/factory';

export type KoliBriFormCallbacks = {
	[Callback.onSubmit]?: EventCallback<Event>;
	[Callback.onReset]?: EventCallback<Event>;
};

export const formCallbacksProp = createCallbacksPropDefinition<KoliBriFormCallbacks>();
