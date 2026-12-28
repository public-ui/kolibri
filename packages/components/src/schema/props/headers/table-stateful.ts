import type { Stringified } from '../../types/common';
import { parseJson } from '../../utils/prop.validators';
import type { Prop } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import type { KoliBriTableHeaders } from './table';

/**
 * Header cells of `kol-table-stateful`, as given. The stateful table derives the sort from them and
 * passes the cells on to the stateless table, which normalizes and checks them.
 */
export type TableStatefulHeadersProp = Prop<'headers', Stringified<KoliBriTableHeaders>, KoliBriTableHeaders>;

export const tableStatefulHeadersProp = createPropDefinition<TableStatefulHeadersProp>('headers', { horizontal: [], vertical: [] }, (value: unknown) => {
	const headers = typeof value === 'string' ? parseJson<unknown>(value) : value;
	if (typeof headers === 'object' && headers !== null) {
		return headers as KoliBriTableHeaders;
	}
	throw new Error('Invalid table headers: expected an object.');
});
