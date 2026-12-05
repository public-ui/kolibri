import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { getFeatureFlag } from 'adopted-style-sheets';

import type {
	AccessKeyPropType,
	AlternativeButtonLinkRolePropType,
	AriaControlsPropType,
	AriaCurrentValuePropType,
	AriaDescriptionPropType,
	ClickableElement,
	CustomClassPropType,
	DisabledPropType,
	DownloadPropType,
	FocusableElement,
	HideLabelPropType,
	HrefPropType,
	IconsPropType,
	InlinePropType,
	LabelWithExpertSlotPropType,
	LinkOnCallbacksPropType,
	LinkTargetPropType,
	ShortKeyPropType,
	TooltipAlignPropType,
	VariantClassNamePropType,
} from '../../schema';
import { validateAccessAndShortKey } from '../../schema/validators/access-and-short-key';
import { createUniqueId } from '../../utils/dev.utils';
import { delegateClick, delegateFocus } from '../../utils/element-interaction';
import { BaseLinkWebComponent } from '../link/base';

/**
 * The **LinkButton** component is semantically a link but has the appearance of a button. All relevant properties of the Link component are adopted and extended with the design-defining properties of a button.
 *
 * @slot expert - Custom label content, e.g. for rich text or icons.
 */
@Component({
	tag: 'kol-link-button',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolLinkButton extends BaseLinkWebComponent implements ClickableElement, FocusableElement {
	@Element()
	protected readonly host?: HTMLKolLinkButtonElement;

	@State()
	public ariaCurrent: string = '';

	@State()
	public ariaDescriptionId: string = createUniqueId('aria-description');

	@State()
	public expertSlot: boolean = false;

	/**
	 * Defines the key combination that can be used to trigger or focus the component's interactive element.
	 */
	@Prop()
	public _accessKey?: AccessKeyPropType = undefined;

	@Watch('_accessKey')
	public watchAccessKey(value?: AccessKeyPropType): void {
		this.applyAccessKey(value);
	}

	/**
	 * Defines which elements are controlled by this component. (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-controls)
	 */
	@Prop()
	public _ariaControls?: AriaControlsPropType = undefined;

	@Watch('_ariaControls')
	public watchAriaControls(value?: AriaControlsPropType): void {
		this.applyAriaControls(value);
	}

	/**
	 * Defines the value for the aria-current attribute.
	 */
	@Prop()
	public _ariaCurrentValue?: AriaCurrentValuePropType = undefined;

	@Watch('_ariaCurrentValue')
	public watchAriaCurrentValue(value?: AriaCurrentValuePropType): void {
		this.applyAriaCurrentValue(value);
	}

	/**
	 * Defines the value for the aria-description attribute.
	 */
	@Prop()
	public _ariaDescription?: AriaDescriptionPropType = undefined;

	@Watch('_ariaDescription')
	public watchAriaDescription(value?: AriaDescriptionPropType): void {
		this.applyAriaDescription(value);
	}

	/**
	 * Defines the custom class attribute if _variant="custom" is set.
	 * @deprecated Use _variant="VARIANT_NAME" instead. We will remove this prop in v5.
	 */
	@Prop()
	public _customClass?: CustomClassPropType = undefined;

	@Watch('_customClass')
	public watchCustomClass(value?: CustomClassPropType): void {
		this.applyCustomClass(value);
	}

	/**
	 * Makes the element non-interactive: it stays focusable and is announced as disabled (aria-disabled), but ignores activation and input.
	 */
	@Prop()
	public _disabled?: DisabledPropType = false;

	@Watch('_disabled')
	public watchDisabled(value?: DisabledPropType): void {
		this.applyDisabled(value);
	}

	/**
	 * Tells the browser that the link contains a file. Optionally sets the filename.
	 */
	@Prop()
	public _download?: DownloadPropType = undefined;

	@Watch('_download')
	public watchDownload(value?: DownloadPropType): void {
		this.applyDownload(value);
	}

	/**
	 * Hides the caption by default and displays the caption text with a tooltip when the
	 * interactive element is focused or the mouse is over it.
	 */
	@Prop()
	public _hideLabel?: HideLabelPropType = false;

	@Watch('_hideLabel')
	public watchHideLabel(value?: HideLabelPropType): void {
		this.applyHideLabel(value);
	}

	/**
	 * Defines the target URI of the link.
	 */
	@Prop()
	public _href!: HrefPropType;

	@Watch('_href')
	public watchHref(value?: HrefPropType): void {
		this.applyHref(value);
	}

	/**
	 * Defines the icon classnames.
	 */
	@Prop()
	public _icons?: IconsPropType = undefined;

	@Watch('_icons')
	public watchIcons(value?: IconsPropType): void {
		this.applyIcons(value);
	}

	/**
	 * Defines whether the component is displayed as a standalone block or inline without enforcing a minimum size of 44px.
	 */
	@Prop()
	public _inline?: InlinePropType = false;

	@Watch('_inline')
	public watchInline(value?: InlinePropType): void {
		this.applyInline(value);
	}

	/**
	 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.). Set to `''` to enable the expert slot.
	 */
	@Prop()
	public _label?: LabelWithExpertSlotPropType = undefined;

	@Watch('_label')
	public watchLabel(value?: LabelWithExpertSlotPropType): void {
		this.applyLabel(value);
	}

	/**
	 * Defines the callback functions for links.
	 */
	@Prop()
	public _on?: LinkOnCallbacksPropType = undefined;

	@Watch('_on')
	public watchOn(value?: LinkOnCallbacksPropType): void {
		this.applyOn(value);
	}

	/**
	 * Defines the role of the components primary element.
	 *
	 * @deprecated We prefer the semantic role of the HTML element and do not allow for customization. We will remove this prop in the future.
	 */
	@Prop()
	public _role?: AlternativeButtonLinkRolePropType = undefined;

	@Watch('_role')
	public watchRole(): void {
		// Deliberately not forwarded: a consumer-set `_role` is not rendered, and the public API keeps
		// that behaviour. Whether `_role` leaves the public surface is an open decision of the owner.
	}

	/**
	 * Adds a visual shortcut hint after the label and instructs the screen reader to read the shortcut aloud.
	 */
	@Prop()
	public _shortKey?: ShortKeyPropType = undefined;

	@Watch('_shortKey')
	public watchShortKey(value?: ShortKeyPropType): void {
		this.applyShortKey(value);
	}

	/**
	 * Defines where to open the link.
	 */
	@Prop()
	public _target?: LinkTargetPropType = undefined;

	@Watch('_target')
	public watchTarget(value?: LinkTargetPropType): void {
		this.applyTarget(value);
	}

	/**
	 * Defines where to show the Tooltip preferably: top, right, bottom or left.
	 */
	@Prop()
	public _tooltipAlign?: TooltipAlignPropType = 'right';

	@Watch('_tooltipAlign')
	public watchTooltipAlign(value?: TooltipAlignPropType): void {
		this.applyTooltipAlign(value);
	}

	/**
	 * Defines which variant should be used for presentation.
	 */
	@Prop()
	public _variant?: VariantClassNamePropType = getFeatureFlag('buttonVariantDefault', this.host) ?? 'normal';

	@Watch('_variant')
	public watchVariant(value?: VariantClassNamePropType): void {
		this.applyVariant(value);
	}

	/**
	 * Sets focus on the internal element.
	 */
	@Method()
	@delegateFocus('ctaRef')
	public focus(options?: FocusOptions): Promise<void> {
		// The focus decorator owns the implementation and forwards `options` to `setFocus`; this body only declares the public signature.
		void options;
		return Promise.resolve();
	}

	/**
	 * Clicks the primary interactive element inside this component.
	 */
	@Method()
	@delegateClick('ctaRef')
	public click(): Promise<void> {
		return Promise.resolve();
	}

	public componentWillLoad(): void {
		this.unsetLinkTabIndex();

		this.watchAccessKey(this._accessKey);
		this.watchAriaControls(this._ariaControls);
		this.watchAriaCurrentValue(this._ariaCurrentValue);
		this.watchAriaDescription(this._ariaDescription);
		this.watchCustomClass(this._customClass);
		this.watchDisabled(this._disabled);
		this.watchDownload(this._download);
		this.watchHideLabel(this._hideLabel);
		this.watchHref(this._href);
		this.watchIcons(this._icons);
		this.watchInline(this._inline);
		this.watchLabel(this._label);
		this.watchOn(this._on);
		this.watchShortKey(this._shortKey);
		this.watchTarget(this._target);
		this.watchTooltipAlign(this._tooltipAlign);
		this.watchVariant(this._variant);

		validateAccessAndShortKey(this._accessKey, this._shortKey);

		this.initLinkBehaviors();
	}

	public componentDidRender(): void {
		this.syncTooltipListeners();
	}

	public disconnectedCallback(): void {
		this.destroyLinkBehaviors();
	}

	public render(): JSX.Element {
		return <Host>{this.renderLinkFC()}</Host>;
	}
}
