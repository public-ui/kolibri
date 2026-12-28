import type { Prop } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import { normalizeInputNumber } from '../helpers/normalizers';
import type { NumberString } from '../value/number';

/**
 * Max prop for the number fields
 *
 * Description:
 * The upper bound of `kol-input-number` and `kol-input-range`, rendered as the native `max` attribute. Unlike
 * `maxProp` of meter and progress it has no default bound.
 *
 * @see https://html.spec.whatwg.org/multipage/input.html#attr-input-max
 */
export type NumberMaxProp = Prop<'max', number | NumberString, number>;
// The default is `undefined`: without a bound the attribute is not rendered.
export const numberMaxProp = createPropDefinition<NumberMaxProp>('max', undefined, normalizeInputNumber);
