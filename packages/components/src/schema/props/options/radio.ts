import type { StencilUnknown } from '../../types/unknown';
import type { Prop } from '../helpers/factory';
import { createOptionsPropDefinition } from '../helpers/options';
import type { RadioOption, RadioOptionsPropType } from './options';

/** An option of `kol-input-radio` may carry a `hint`. */
export type RadioOptionsProp = Prop<'options', RadioOptionsPropType, RadioOption<StencilUnknown>[]>;

export const radioOptionsProp = createOptionsPropDefinition<RadioOptionsProp>();
