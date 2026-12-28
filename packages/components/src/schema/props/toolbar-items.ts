import type { SimpleProp } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeArray } from './helpers/normalizers';
import type { LinkProps } from './links/link';
import type { InternalButtonProps } from './smart-button';

export type ToolbarItemPropType =
	| ({
			type: 'button';
	  } & InternalButtonProps)
	| ({
			type: 'link';
	  } & LinkProps)
	| {
			type: 'hr';
	  };
/**
 * Defines the primary toolbar items.
 */
export type ToolbarItemsPropType = ToolbarItemPropType[];

/**
 * Toolbar items prop.
 *
 * Accepts the item array or its JSON string. Every entry must be a non-null object. One invalid
 * entry rejects the whole value and keeps the previously rendered items.
 */
export type ToolbarItemsProp = SimpleProp<'items', ToolbarItemsPropType>;

export const toolbarItemsProp = createPropDefinition<ToolbarItemsProp>(
	'items',
	[],
	(value) => normalizeArray(value) as ToolbarItemsPropType,
	(items) => items.every((item) => typeof item === 'object' && item !== null),
);
