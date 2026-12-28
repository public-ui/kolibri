import type { Prop } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import { normalizeInputNumber } from '../helpers/normalizers';

export type NumberString = `${number}` | `${number}.${number}`;

/**
 * Value prop for the number fields
 *
 * Description:
 * The current value of `kol-input-number` and `kol-input-range`.
 *
 * @see https://html.spec.whatwg.org/multipage/input.html#number-state-(type=number)
 */
export type NumberValueProp = Prop<'value', number | NumberString | null, number>;
// The default is `undefined`: an empty field has no value, which must stay distinguishable from `0`.
export const numberValueProp = createPropDefinition<NumberValueProp>('value', undefined, normalizeInputNumber);
