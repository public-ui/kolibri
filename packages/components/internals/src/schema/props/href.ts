import type { ComponentPropsRequired } from '../../controller/generic-types';

/* types */
export type HrefPropType = string;

/**
 * Defines the target URI of the link.
 */
export type PropHref = {
	href: HrefPropType;
};

export type HrefProp = ComponentPropsRequired<PropHref>;
