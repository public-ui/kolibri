import type { EventCallback } from '../../types/callbacks';
import { createCallbacksPropDefinition } from '../helpers/factory';

export type KoliBriAlertEventCallbacks = {
	onClose?: EventCallback<Event>;
};

export const alertCallbacksProp = createCallbacksPropDefinition<KoliBriAlertEventCallbacks>();
