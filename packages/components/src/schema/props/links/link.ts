import type { ComponentPropsOptional, ComponentPropsRequired } from '../../generic-types';
import type { PropAccessKey } from '../access-key';
import type { PropAriaControls } from '../aria-controls';
import type { PropAriaCurrentValue } from '../aria-current-value';
import type { PropAriaDescription } from '../aria-description';
import type { PropLinkOnCallbacks } from '../callbacks/link';
import type { PropDisabled } from '../disabled';
import type { PropDownload } from '../download';
import type { PropHideLabel } from '../hide-label';
import type { PropHref } from '../href';
import type { PropIcons } from '../icons/icons';
import type { PropInline } from '../inline';
import type { PropLabelWithExpertSlot } from '../label/label';
import type { PropLinkTarget } from '../link-target';
import type { PropAlternativeButtonLinkRole } from '../role';
import type { PropShortKey } from '../short-key';
import type { PropTooltipAlign } from '../tooltip-align';

/**
 * https://twitter.com/housecor/status/1541037184622403584?t=HoUiOAZEcXFeuDl-VWAEZg
 * https://mui.com/material-ui/react-link/#accessibility
 * https://mui.com/material-ui/react-button/#text-button
 */
export type RequiredLinkProps = PropHref;
export type OptionalLinkProps = {
	tabIndex: number;
} & PropAccessKey &
	PropAlternativeButtonLinkRole &
	PropAriaCurrentValue &
	PropAriaControls &
	PropAriaDescription &
	PropDisabled &
	PropDownload &
	PropHideLabel &
	PropIcons &
	PropInline &
	PropLabelWithExpertSlot &
	PropLinkOnCallbacks &
	PropLinkTarget &
	PropShortKey &
	PropTooltipAlign;

export type LinkProps = ComponentPropsRequired<RequiredLinkProps> & ComponentPropsOptional<OptionalLinkProps>;
