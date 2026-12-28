import type { Callback } from '../enums/callback';
import type { ComponentPropsOptional, ComponentPropsRequired } from '../generic-types';
import type { EventValueOrEventCallback } from '../types/callbacks';
import type { Stringified } from '../types/common';
import { uiUxHintMillerscheZahl } from '../utils/a11y.tipps';
import type { PropDisabled } from './disabled';
import type { Prop } from './helpers/factory';
import { createPropDefinition } from './helpers/factory';
import { normalizeArray } from './helpers/normalizers';
import type { PropHideLabel } from './hide-label';
import type { KoliBriIconsProp } from './icons/icons';
import type { PropLabelLangSegments } from './label/label';
import type { PropTooltipAlign } from './tooltip-align';

export type KoliBriTabButtonCallbacks = {
	[Callback.onSelect]?: EventValueOrEventCallback<CustomEvent | KeyboardEvent | MouseEvent | PointerEvent, number>;
};
type RequiredTabButtonProps = PropLabelLangSegments;
type OptionalTabButtonProps = {
	icons: Stringified<KoliBriIconsProp>;
	on: KoliBriTabButtonCallbacks;
} & PropDisabled &
	PropHideLabel &
	PropTooltipAlign;
export type TabButtonProps = ComponentPropsRequired<RequiredTabButtonProps> & ComponentPropsOptional<OptionalTabButtonProps>;

/**
 * Tab buttons of `kol-tabs`.
 *
 * External type is `Stringified<TabButtonProps[]>` (JSON string when set via attribute, array
 * when set via property), internal type is the parsed array.
 *
 * Every entry must be an object with a non-empty string `_label`. One invalid entry rejects the
 * whole value and keeps the previously rendered tabs.
 */
export type TabsProp = Prop<'tabs', Stringified<TabButtonProps[]>, TabButtonProps[]>;

export const tabsProp = createPropDefinition<TabsProp>(
	'tabs',
	[],
	(value) => normalizeArray(value) as TabButtonProps[],
	(items) =>
		items.every(
			(item) => typeof item === 'object' && item !== null && (Array.isArray(item._label) || (typeof item._label === 'string' && item._label.length > 0)),
		),
	{
		hints: (_propName, items) => uiUxHintMillerscheZahl('KolTabs', items.length),
	},
);
