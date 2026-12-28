import type { Callback } from '../../enums/callback';
import type { EventValueOrEventCallback } from '../../types/callbacks';
import { createCallbacksPropDefinition } from '../helpers/factory';

export type KoliBriPaginationButtonCallbacks = {
	[Callback.onClick]?: EventValueOrEventCallback<Event, number>;
	onChangePage?: EventValueOrEventCallback<Event, number>;
	onChangePageSize?: EventValueOrEventCallback<Event, number>;
};

export const paginationCallbacksProp = createCallbacksPropDefinition<KoliBriPaginationButtonCallbacks>();
