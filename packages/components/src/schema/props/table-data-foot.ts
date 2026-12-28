import type { Stringified } from '../types/common';
import type { Prop } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import type { KoliBriTableDataType } from './table-data';
import { isTableRows, normalizeTableRows } from './table-data';

/**
 * Defines the data for the table footer.
 */
export type TableDataFootPropType = Stringified<KoliBriTableDataType[]>;

/**
 * Rows of the table footer. Same shape and normalization as the body rows (`tableDataProp`).
 */
export type TableDataFootProp = Prop<'dataFoot', Stringified<KoliBriTableDataType[]>, KoliBriTableDataType[]>;

export const tableDataFootProp = createPropDefinition<TableDataFootProp>('dataFoot', [], normalizeTableRows, isTableRows);
