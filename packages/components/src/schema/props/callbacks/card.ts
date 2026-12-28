import type { EventCallback } from '../../types/callbacks';
import { createCallbacksPropDefinition } from '../helpers/factory';

export type KoliBriCardEventCallbacks = {
	onClose?: EventCallback<Event>;
	onFocus?: EventCallback<FocusEvent>;
	onBlur?: EventCallback<FocusEvent>;
};

export const cardCallbacksProp = createCallbacksPropDefinition<KoliBriCardEventCallbacks>();
