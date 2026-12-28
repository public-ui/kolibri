import type { ComponentPropsOptional, ComponentPropsRequired } from '../../generic-types';
import type { StencilUnknown } from '../../types/unknown';
import type { PropButtonCallbacks } from '../callbacks/button';
import { createLinksPropDefinition } from '../helpers/links';
import type { PropHideLabel } from '../hide-label';
import type { PropHref } from '../href';
import type { PropIcons } from '../icons/icons';
import type { PropLabelLangSegments } from '../label/label';
import type { PropLinkTarget } from '../link-target';

/**
 * This types specifies the props of a link or button in navigations.
 * We will support a mixin of link and button inside a navigation.
 * Not all possible props of a link or button are relevant and supported.
 */

type RequiredNavButtonProps = PropLabelLangSegments & PropButtonCallbacks<StencilUnknown>;
type RequiredNavLinkProps = PropHref;
type RequiredNavTextProps = PropLabelLangSegments;

type OptionalButtonOrLinkOrTextProps = PropHideLabel & {
	active: boolean; // TODO: realy needed?
	// tabIndex: number; // possible, but sensible ?! -> Ticket?
	// tooltipAlign: Alignment; // possible, but sensible ?! -> Ticket?
} & PropIcons &
	PropLinkTarget;
type OptionalNavButtonProps = OptionalButtonOrLinkOrTextProps & {
	disabled: boolean;
};

type OptionalButtonOrLinkOrTextWithChildrenProps = OptionalButtonOrLinkOrTextProps & {
	children: ButtonOrLinkOrTextWithChildrenProps[];
} & PropLabelLangSegments;
type OptionalButtonWithChildrenProps = OptionalNavButtonProps & {
	children: ButtonOrLinkOrTextWithChildrenProps[];
};
export type ButtonWithChildrenProps = ComponentPropsRequired<RequiredNavButtonProps> & ComponentPropsOptional<OptionalButtonWithChildrenProps>;
export type LinkWithChildrenProps = ComponentPropsRequired<RequiredNavLinkProps> & ComponentPropsOptional<OptionalButtonOrLinkOrTextWithChildrenProps>;
type TextWithChildrenProps = ComponentPropsRequired<RequiredNavTextProps> & ComponentPropsOptional<OptionalButtonOrLinkOrTextWithChildrenProps>;
export type ButtonOrLinkOrTextWithChildrenProps = ButtonWithChildrenProps | LinkWithChildrenProps | TextWithChildrenProps;

export const navLinksProp = createLinksPropDefinition<ButtonOrLinkOrTextWithChildrenProps>('KolNav');
