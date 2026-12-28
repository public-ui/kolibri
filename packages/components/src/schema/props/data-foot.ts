import type { Stringified } from '../types/common';
import type { KoliBriTableDataType } from './data';
import { isTableRows, normalizeTableRows } from './data';
import type { Prop } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';

/**
 * Defines the data for the table footer.
 */
export type TableDataFootPropType = Stringified<KoliBriTableDataType[]>;

/**
 * Rows of the table footer. Same shape and normalization as the body rows (`dataProp`).
 */
export type DataFootProp = Prop<'dataFoot', Stringified<KoliBriTableDataType[]>, KoliBriTableDataType[]>;

export const dataFootProp = createPropDefinition<DataFootProp>('dataFoot', [], normalizeTableRows, isTableRows);
