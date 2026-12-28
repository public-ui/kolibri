import type { Stringified } from '../../types/common';
import type { StencilUnknown } from '../../types/unknown';
import type { Prop } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';

/**
 * Value prop for a list of values of any type
 *
 * Description:
 * The selected values; a single value is wrapped into a list. A JSON string is not parsed, it is a
 * value of its own. The default is the empty list. `kol-select` keeps `null` as `[null]` instead of
 * applying this definition to it.
 */
export type ListValueProp = Prop<'value', Stringified<StencilUnknown[]> | Stringified<StencilUnknown>, StencilUnknown[]>;
export const listValueProp = createPropDefinition<ListValueProp>('value', [], (value: unknown) =>
	Array.isArray(value) ? (value as StencilUnknown[]) : [value as StencilUnknown],
);
