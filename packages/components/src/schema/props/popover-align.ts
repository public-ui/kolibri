import type { AlignPropType } from './align-options';
import { createAlignPropDefinition } from './helpers/align';
import type { SimpleProp } from './helpers/factory';

/* types */
export type PopoverAlignPropType = AlignPropType;

/**
 * Defines where to show the popover preferably: top, right, bottom or left.
 */
export type PropPopoverAlign = {
	popoverAlign: PopoverAlignPropType;
};

/**
 * Popover align prop.
 *
 * Same valid values as {@link alignProp} ('top' | 'right' | 'bottom' | 'left'); the default is
 * `'bottom'`, the documented default of `_popoverAlign`.
 */
export type PopoverAlignProp = SimpleProp<'popoverAlign', AlignPropType>;

export const popoverAlignProp = createAlignPropDefinition<PopoverAlignProp>('popoverAlign', 'bottom');
