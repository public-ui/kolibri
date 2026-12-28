import type { EventCallback } from '../../types/callbacks';
import { createCallbacksPropDefinition } from '../helpers/factory';

export type KoliBriImageEventCallbacks = {
	onError?: EventCallback<Event>;
	onLoad?: EventCallback<Event>;
};

export const imageCallbacksProp = createCallbacksPropDefinition<KoliBriImageEventCallbacks>();
