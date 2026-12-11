import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, State, Watch } from '@stencil/core';

import { translate } from '../../i18n';
import type { SplitButtonWebComponentInterface } from '../../internal/functional-components/button/api';
import { createPopoverButtonItem } from '../../internal/functional-components/popover-button/item';
import { SplitButtonFC } from '../../internal/functional-components/split-button/component';
import type {
	AccessKeyPropType,
	AlternativeButtonLinkRolePropType,
	AriaControlsPropType,
	AriaDescriptionPropType,
	AriaExpandedPropType,
	AriaLabelPropType,
	AriaSelectedPropType,
	ButtonCallbacksPropType,
	ButtonTypePropType,
	ClickableElement,
	CustomClassPropType,
	DisabledPropType,
	FocusableElement,
	HideLabelPropType,
	IconsPropType,
	KolFocusOptions,
	LabelWithExpertSlotPropType,
	NamePropType,
	ShortKeyPropType,
	StencilUnknown,
	SyncValueBySelectorPropType,
	TooltipAlignPropType,
	VariantClassNamePropType,
} from '../../schema';
import clsx from '../../utils/clsx';
import { createUniqueId } from '../../utils/dev.utils';
import { delegateClick, delegateFocus } from '../../utils/element-interaction';
import { BaseButtonWebComponent } from '../button/base';

/**
 * The **SplitButton** component can be used to display a two-part button. The primary button is typically used for
 * a main action, while the secondary button opens a context menu (`Popover`) that contains additional actions.
 *
 * @slot - Allows arbitrary HTML to be inserted into the dropdown.
 */
@Component({
	tag: 'kol-split-button',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolSplitButton extends BaseButtonWebComponent implements ClickableElement, FocusableElement, SplitButtonWebComponentInterface {
	@Element()
	protected readonly host?: HTMLKolSplitButtonElement;

	@State()
	public ariaDescriptionId: string = createUniqueId('aria-description');

	/** Whether the dropdown popover is open. Derived from the popover's native `toggle` event. */
	@State()
	public dropdownOpen = false;

	/**
	 * Orchestration of the dropdown half: the popover controller, its tooltip behavior, the element
	 * refs and the fully resolved `PopoverButtonFC` props. The primary half is orchestrated by the
	 * inherited button implementation, so the two halves never share a render-prop store.
	 */
	private readonly dropdownItem = createPopoverButtonItem({
		getEventTarget: () => this.dropdownElement,
		getFlagHost: () => this.host,
		getOpen: () => this.dropdownOpen,
		hideLabel: true,
		icons: 'kolicon-chevron-down',
		label: translate('kol-split-button-dropdown-label-open'),
		popoverAlign: 'bottom',
		setOpen: (open) => {
			this.dropdownOpen = open;
		},
	});

	private dropdownElement?: HTMLDivElement;

	public constructor() {
		super();
		this.initFormAssociation();
	}

	/**
	 * Defines the key combination that can be used to trigger or focus the component's interactive element.
	 */
	@Prop()
	public _accessKey?: AccessKeyPropType = undefined;

	@Watch('_accessKey')
	public watchAccessKey(value?: AccessKeyPropType): void {
		this.applyAccessKey(value, this._shortKey);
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
	 * Defines the value for the aria-description attribute.
	 */
	@Prop()
	public _ariaDescription?: AriaDescriptionPropType = undefined;

	@Watch('_ariaDescription')
	public watchAriaDescription(value?: AriaDescriptionPropType): void {
		this.applyAriaDescription(value);
	}

	/**
	 * Defines whether the interactive element of the component expanded something. (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-expanded)
	 */
	@Prop()
	public _ariaExpanded?: AriaExpandedPropType = undefined;

	@Watch('_ariaExpanded')
	public watchAriaExpanded(value?: AriaExpandedPropType): void {
		this.applyAriaExpanded(value);
	}

	/**
	 * Defines the accessible name, decoupled from the visible label. A set value must contain the
	 * visible label (https://github.com/public-ui/kolibri/discussions/9307); an invalid value is
	 * ignored. Unset, the accessible name falls back to the visible label.
	 */
	@Prop()
	public _ariaLabel?: AriaLabelPropType = undefined;

	@Watch('_ariaLabel')
	public watchAriaLabel(value?: AriaLabelPropType): void {
		this.applyAriaLabel(value, this._label);
	}

	/**
	 * Defines whether the interactive element of the component is selected (e.g. role=tab). (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-selected)
	 */
	@Prop()
	public _ariaSelected?: AriaSelectedPropType = undefined;

	@Watch('_ariaSelected')
	public watchAriaSelected(value?: AriaSelectedPropType): void {
		this.applyAriaSelected(value);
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
	 * Makes the element not focusable and ignore all events.
	 */
	@Prop()
	public _disabled?: DisabledPropType = false;

	@Watch('_disabled')
	public watchDisabled(value?: DisabledPropType): void {
		this.applyDisabled(value);
		this.dropdownItem.setDisabled(value);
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
	 * Defines the icon classnames.
	 */
	@Prop()
	public _icons?: IconsPropType = undefined;

	@Watch('_icons')
	public watchIcons(value?: IconsPropType): void {
		this.applyIcons(value);
	}

	/**
	 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.).
	 */
	@Prop()
	public _label!: LabelWithExpertSlotPropType;

	@Watch('_label')
	public watchLabel(value?: LabelWithExpertSlotPropType): void {
		this.applyLabel(value);
	}

	/**
	 * Defines the technical name of an input field.
	 */
	@Prop()
	public _name?: NamePropType = undefined;

	@Watch('_name')
	public watchName(value?: NamePropType): void {
		this.applyName(value);
	}

	/**
	 * Defines the callback functions for button events.
	 */
	@Prop()
	public _on?: ButtonCallbacksPropType<StencilUnknown> = undefined;

	@Watch('_on')
	public watchOn(value?: ButtonCallbacksPropType<StencilUnknown>): void {
		// Only `onClick` reaches the primary button; `onMouseDown`/`onFocus`/`onBlur` are not called,
		// and the public API keeps that behaviour.
		this.applyOn({ onClick: value?.onClick });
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
		this.applyShortKey(value, this._accessKey);
	}

	/**
	 * Selector for synchronizing the value with another input element.
	 * @internal
	 */
	@Prop()
	public _syncValueBySelector?: SyncValueBySelectorPropType = undefined;

	@Watch('_syncValueBySelector')
	public watchSyncValueBySelector(value?: SyncValueBySelectorPropType): void {
		this.applySyncValueBySelector(value);
	}

	/**
	 * Defines where to show the Tooltip preferably: top, right, bottom or left.
	 */
	@Prop()
	public _tooltipAlign?: TooltipAlignPropType = 'top';

	@Watch('_tooltipAlign')
	public watchTooltipAlign(value?: TooltipAlignPropType): void {
		this.applyTooltipAlign(value);
	}

	/**
	 * Defines either the type of the component or of the components interactive element.
	 */
	@Prop()
	public _type?: ButtonTypePropType = 'button';

	@Watch('_type')
	public watchType(value?: ButtonTypePropType): void {
		this.applyType(value);
	}

	/**
	 * Defines the value of the element.
	 */
	@Prop()
	public _value?: StencilUnknown = undefined;

	@Watch('_value')
	public watchValue(value?: StencilUnknown): void {
		this.applyValue(value);
	}

	/**
	 * Defines which variant should be used for presentation.
	 */
	@Prop()
	public _variant?: VariantClassNamePropType = 'normal';

	@Watch('_variant')
	public watchVariant(value?: VariantClassNamePropType): void {
		this.applyVariant(value);
	}

	/**
	 * Returns the current value.
	 */
	@Method()
	public getValue(): Promise<StencilUnknown> {
		return Promise.resolve(this._value);
	}

	/**
	 * Sets focus on the internal element.
	 */
	@Method()
	@delegateFocus('ctaRef')
	public focus(options?: KolFocusOptions): Promise<void> {
		// The focus decorator owns the implementation and forwards `options` to `setFocus`; this body only declares the public signature.
		void options;
		return Promise.resolve();
	}

	/**
	 * Clicks the primary interactive element inside this component.
	 */
	@Method()
	@delegateClick('ctaRef')
	public async click(): Promise<void> {
		return Promise.resolve();
	}

	/**
	 * Closes the dropdown.
	 */
	@Method()
	public closePopup(): Promise<void> {
		this.dropdownItem.hide();
		return Promise.resolve();
	}

	public componentWillLoad(): void {
		this.unsetButtonTabIndex();

		this.watchAccessKey(this._accessKey);
		this.watchAriaControls(this._ariaControls);
		this.watchAriaDescription(this._ariaDescription);
		this.watchAriaExpanded(this._ariaExpanded);
		this.watchAriaLabel(this._ariaLabel);
		this.watchAriaSelected(this._ariaSelected);
		this.watchCustomClass(this._customClass);
		this.watchDisabled(this._disabled);
		this.watchHideLabel(this._hideLabel);
		this.watchIcons(this._icons);
		// No public `_inline`: the primary button is never inline and renders as `kol-button--standalone`.
		this.applyInline(false);
		this.watchLabel(this._label);
		this.watchName(this._name);
		this.watchOn(this._on);
		this.watchShortKey(this._shortKey);
		this.watchSyncValueBySelector(this._syncValueBySelector);
		this.watchTooltipAlign(this._tooltipAlign);
		this.watchType(this._type);
		this.watchValue(this._value);
		this.watchVariant(this._variant);

		this.initTooltipBehavior();
	}

	public componentDidRender(): void {
		this.syncTooltipListeners();
		this.dropdownItem.syncListeners();
	}

	public disconnectedCallback(): void {
		this.destroyTooltipBehavior();
		this.dropdownItem.destroy();
	}

	private readonly setDropdownRef = (element?: HTMLDivElement) => {
		this.dropdownElement = element;
	};

	/**
	 * The box around the primary button carries the raw variant name — not the normalized
	 * `kol-button--<variant>` class `ButtonFC` renders — so themes can address the half by the
	 * variant the consumer asked for.
	 */
	private getButtonWrapperClass(): string {
		return clsx({
			[this._variant as string]: this._variant !== 'custom',
			[this._customClass as string]: this._variant === 'custom' && typeof this._customClass === 'string' && this._customClass.length > 0,
		});
	}

	public render(): JSX.Element {
		return (
			<Host>
				<SplitButtonFC
					buttonProps={this.getButtonFCProps()}
					buttonWrapperClass={this.getButtonWrapperClass()}
					dropdownProps={this.dropdownItem.getFcProps()}
					refDropdown={this.setDropdownRef}
				/>
			</Host>
		);
	}
}
