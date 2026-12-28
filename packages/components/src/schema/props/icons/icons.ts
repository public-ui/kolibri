import type { Stringified } from '../../types/common';
import { isObject, isString, isStyle } from '../../validators/common';
import type { AlignPropType } from '../align-options';
import type { SimpleProp } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import { normalizeObject, normalizeString } from '../helpers/normalizers';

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
 * Icons prop for multi-directional icon display
 *
 * Description:
 * Specifies icons to display in one or more directions (top, right, bottom, left).
 * Can accept either a single icon class or an object with directional icon specifications.
 *
 * Usage:
 * - String: A single icon class name (displayed on the left by default)
 * - Object: Directional icons (e.g., { top: 'icon-class', left: 'icon-class' })
 * - Default: empty object (no icons)
 *
 * Accessibility:
 * - Icons must have descriptive labels to meet WCAG 1.1.1
 * - Use the label prop to provide text alternatives
 * - Icons should not be the sole means of conveying information (WCAG 1.3.3)
 *
 * @see https://www.w3.org/WAI/WCAG21/Understanding/non-text-content.html
 */
export type IconsProp = SimpleProp<'icons', KoliBriIconsProp>;

function normalizeIcons(value: unknown): KoliBriIconsProp | never {
	if (!value || (typeof value === 'string' && value === '')) {
		return {};
	}
	// A directional icon object arrives as a JSON string whenever it is set through an HTML
	// attribute rather than a JS property — the prop is declared `Stringified<KoliBriIconsProp>`.
	if (typeof value === 'string' && /^[{[]/.test(value.trim())) {
		return normalizeObject(value) as KoliBriIconsProp;
	}
	// If it's a string, return it as-is
	if (typeof value === 'string') {
		return normalizeString(value);
	}
	// If it's an object, normalize it
	if (typeof value === 'object') {
		return normalizeObject(value) as KoliBriIconsProp;
	}
	throw new Error(`Invalid icons: ${typeof value}`);
}

function validateIcons(value: KoliBriIconsProp): boolean {
	// String is valid if it's non-empty
	if (typeof value === 'string') {
		return value.length > 0;
	}
	// Object is always valid (even if empty)
	return typeof value === 'object' && value !== null;
}

export const iconsProp = createPropDefinition<IconsProp>('icons', {} as KoliBriIconsProp, normalizeIcons, validateIcons);
