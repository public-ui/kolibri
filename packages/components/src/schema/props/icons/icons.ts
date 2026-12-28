import type { Stringified } from '../../types/common';
import { isObject, isString, isStyle } from '../../validators/common';
import type { AlignPropType } from '../align-options';
import type { SimpleProp } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import { normalizeString } from '../helpers/normalizers';

export type AnyIconFontClass = string;

export type KoliBriCustomIcon = {
	icon: AnyIconFontClass;
	label?: string;
	style?: Record<string, string>;
};

export type IconOrIconClass = AnyIconFontClass | KoliBriCustomIcon;

export type KoliBriHorizontalIcons = {
	right?: IconOrIconClass;
	left?: IconOrIconClass;
};

type KoliBriVerticalIcons = {
	top?: IconOrIconClass;
	bottom?: IconOrIconClass;
};

export type KoliBriAllIcons = KoliBriHorizontalIcons & KoliBriVerticalIcons;

export type KoliBriIconsProp = AnyIconFontClass | KoliBriAllIcons;
export type KoliBriHorizontalIconsProp = AnyIconFontClass | KoliBriHorizontalIcons;

export type KoliBriIconsState = KoliBriAllIcons;

export type IconsPropType = Stringified<KoliBriIconsProp>;
export type IconsHorizontalPropType = Stringified<KoliBriHorizontalIconsProp>;

/**
 * Defines the icon classnames.
 */
export type PropIcons = {
	icons: IconsPropType;
};

const mapCustomIcon = (state: KoliBriIconsState, alignment: AlignPropType, icon?: AnyIconFontClass | KoliBriCustomIcon) => {
	if (isObject(icon)) {
		state[alignment] = icon as KoliBriCustomIcon;
	} else if (isString(icon, 1)) {
		state[alignment] = {
			icon: icon as AnyIconFontClass,
		};
	}
};

export const mapIconProp2State = (icon: KoliBriIconsProp): KoliBriIconsState => {
	let state: KoliBriIconsState = {};
	if (isString(icon, 1)) {
		state = {
			left: {
				icon: icon as AnyIconFontClass,
			},
		};
	} else if (typeof icon === 'object' && icon !== null) {
		mapCustomIcon(state, 'top', icon.top);
		mapCustomIcon(state, 'right', icon.right);
		mapCustomIcon(state, 'bottom', icon.bottom);
		mapCustomIcon(state, 'left', icon.left);
	}
	return state;
};

export const isIcon = (value?: unknown): boolean =>
	typeof value === 'object' &&
	value !== null &&
	(typeof (value as KoliBriCustomIcon).style === 'undefined' || isStyle((value as KoliBriCustomIcon).style)) &&
	(typeof (value as KoliBriCustomIcon).label === 'undefined' || isString((value as KoliBriCustomIcon).label)) &&
	isString((value as KoliBriCustomIcon).icon, 1);

/**
 * Icons prop for icon class names
 *
 * Description:
 * Specifies the icon(s) to display via CSS class names (e.g., icon fonts). Icons are
 * visual indicators that supplement or replace text content.
 *
 * Usage (according to WCAG 2.1 and WAI-ARIA):
 * - Decorative icons: Must be hidden from assistive technologies (aria-hidden="true")
 * - Informative icons: Must have a text alternative (WCAG 1.1.1 Non-text Content)
 *   - Use the label prop or aria-label to provide an accessible name
 * - Icons must not be the sole means of conveying information (WCAG 1.3.3 Sensory Characteristics)
 * - Icon colors must have sufficient contrast against their background (WCAG 1.4.11 Non-text Contrast, 3:1 ratio)
 * - Icons used in interactive elements must meet minimum target size (WCAG 2.5.8 Target Size)
 *
 * @see https://www.w3.org/WAI/WCAG21/Understanding/non-text-content.html
 * @see https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html
 * @see https://www.w3.org/WAI/WCAG21/Understanding/sensory-characteristics.html
 * @see https://www.w3.org/TR/wai-aria-1.2/#aria-hidden
 */
export type IconsProp = SimpleProp<'icons', string>;
export const iconsProp = createPropDefinition<IconsProp>('icons', 'kolicon-logo', normalizeString);
