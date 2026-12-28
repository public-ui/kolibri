import type { StencilUnknown } from '../../types/unknown';
import type { Prop } from '../helpers/factory';
import { createOptionsPropDefinition } from '../helpers/options';
import type { Option, OptionsPropType } from './options';

export type SingleSelectOptionsProp = Prop<'options', OptionsPropType, Option<StencilUnknown>[]>;

export const singleSelectOptionsProp = createOptionsPropDefinition<SingleSelectOptionsProp>();
