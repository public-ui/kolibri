import type { StencilUnknown } from '../../types/unknown';
import type { SimpleProp } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';

/**
 * Value prop for a single value of any type
 *
 * Description:
 * The value of the selected option; an option is selected when its `value` is strictly equal. Any value
 * is accepted, an array is reduced to its first entry. The default is `null`, no option is selected.
 * `kol-input-radio` keeps `null` and `undefined` as value instead of applying this definition to them.
 */
export type SingleValueProp = SimpleProp<'value', StencilUnknown>;
export const singleValueProp = createPropDefinition<SingleValueProp>('value', null as unknown as NonNullable<StencilUnknown>, (value: unknown) =>
	Array.isArray(value) ? (value[0] as NonNullable<StencilUnknown>) : (value as NonNullable<StencilUnknown>),
);
