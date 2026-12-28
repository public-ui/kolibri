import type { Callback } from '../../enums/callback';
import type { EventValueOrEventCallback } from '../../types/callbacks';
import type { KoliBriSortDirection, TableHeaderCells } from '../headers/cells';
import { createCallbacksPropDefinition } from '../helpers/factory';
import type { KoliBriTableDataType } from '../table-data';
import type { KoliBriTableSelectionKeys } from '../table-selection';

export type SortEventPayload = {
	key: string;
	currentSortDirection: KoliBriSortDirection;
};

export type SelectionChangeEventPayload = KoliBriTableSelectionKeys;
export type StatefulSelectionChangeEventPayload = KoliBriTableDataType[] | null;
export type ChangeHeaderCellsEventPayload = TableHeaderCells;

/**
 * Defines the callback functions for table events.
 */
export type TableCallbacksPropType = {
	[Callback.onSort]?: EventValueOrEventCallback<MouseEvent, SortEventPayload>;
	[Callback.onSelectionChange]?: EventValueOrEventCallback<Event, SelectionChangeEventPayload>;
	[Callback.onChangeHeaderCells]?: EventValueOrEventCallback<Event, ChangeHeaderCellsEventPayload>;
};
export type TableStatefulCallbacksPropType = {
	[Callback.onSelectionChange]?: EventValueOrEventCallback<Event, StatefulSelectionChangeEventPayload>;
};

export const tableCallbacksProp = createCallbacksPropDefinition<TableCallbacksPropType>();
