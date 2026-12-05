/* types */
export type DisabledPropType = boolean;

/**
 * Makes the element non-interactive: it stays focusable and is announced as disabled (aria-disabled), but ignores activation and input.
 */
export type PropDisabled = {
	disabled: DisabledPropType;
};
