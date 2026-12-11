/* types */
export type AriaLabelPropType = string;

/**
 * Defines the value for the aria-label attribute, decoupled from the visible label. A set value
 * must contain the visible label; see the button ADR (https://github.com/public-ui/kolibri/discussions/9307).
 */
export type PropAriaLabel = {
	ariaLabel: AriaLabelPropType;
};
