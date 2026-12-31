import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, State, Watch } from '@stencil/core';

import { getValiditySnapshot } from '../../internal/functional-components/form-field/validity';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import type { SelectApi } from '../../internal/functional-components/select/api';
import { selectPropsConfig } from '../../internal/functional-components/select/api';
import { BaseSelectWebComponent } from '../../internal/functional-components/select/base-web-component';
import type {
	AccessKeyPropType,
	AriaDetailsPropType,
	ClickableElement,
	DisabledPropType,
	FocusableElement,
	FormFieldLabelInfoPopoverProps,
	HideLabelPropType,
	HideMsgPropType,
	HintPropType,
	IconsHorizontalPropType,
	InputTypeOnDefault,
	KolFocusOptions,
	LabelWithExpertSlotPropType,
	MsgPropType,
	MultiplePropType,
	NamePropType,
	OptionsWithOptgroupPropType,
	RequiredPropType,
	RowsPropType,
	ShortKeyPropType,
	StencilUnknown,
	Stringified,
	SyncValueBySelectorPropType,
	TabIndexPropType,
	TooltipAlignPropType,
	TouchedPropType,
	ValidityStateSnapshot,
	VariantClassNamePropType,
} from '../../schema';
import { createUniqueId } from '../../utils/dev.utils';
import { createCtaRef, delegateClick, delegateFocus } from '../../utils/element-interaction';

/**
 * @slot expert - Custom label content, e.g. for rich text or icons. https://public-ui.github.io/docs/concepts/expert-slot
 */
@Component({
	tag: 'kol-select',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolSelect extends BaseSelectWebComponent implements ClickableElement, FocusableElement, WebComponentInterface<SelectApi> {
	@Element()
	protected readonly host?: HTMLKolSelectElement;

	@State()
	public id = createUniqueId('select');

	/** Whether the info popover of the label is open. */
	@State()
	public infoPopoverOpen = false;

	@State()
	public inputHasFocus = false;

	protected readonly ctaRef = createCtaRef<HTMLSelectElement>();

	protected readonly propsConfig: PropsConfigShape = selectPropsConfig;

	public constructor() {
		super();
		this.initFormAssociation('select', this._name);
	}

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
	 * References an external element by ID that provides accessible details for this select.
	 *
	 * Behavior and screen reader support: see `AriaDetailsPropType` and KNOWN_ISSUES.md.
	 */
	@Prop()
	public _ariaDetails?: AriaDetailsPropType = undefined;

	@Watch('_ariaDetails')
	public watchAriaDetails(value?: AriaDetailsPropType): void {
		this.applyAriaDetails(value);
	}

	/**
	 * Makes the element not focusable and ignore all events.
	 */
	@Prop()
	public _disabled?: DisabledPropType = false;

	@Watch('_disabled')
	public watchDisabled(value?: DisabledPropType): void {
		this.applyDisabled(value);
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
	 * Hides the error message but leaves it in the DOM for the input's aria-describedby.
	 */
	@Prop()
	public _hideMsg?: HideMsgPropType = false;

	@Watch('_hideMsg')
	public watchHideMsg(value?: HideMsgPropType): void {
		this.applyHideMsg(value);
	}

	/**
	 * Defines the hint text.
	 */
	@Prop()
	public _hint?: HintPropType = '';

	@Watch('_hint')
	public watchHint(value?: HintPropType): void {
		this.applyHint(value);
	}

	/**
	 * Defines the icon classnames.
	 */
	@Prop()
	public _icons?: IconsHorizontalPropType = undefined;

	@Watch('_icons')
	public watchIcons(value?: IconsHorizontalPropType): void {
		this.applyIcons(value);
	}

	/**
	 * Defines the informational popover after the label.
	 */
	@Prop()
	public _infoPopover?: FormFieldLabelInfoPopoverProps = undefined;

	@Watch('_infoPopover')
	public watchInfoPopover(value?: FormFieldLabelInfoPopoverProps): void {
		this.applyInfoPopover(value);
	}

	/**
	 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.). Set to `''` to enable the expert slot.
	 */
	@Prop()
	public _label!: LabelWithExpertSlotPropType;

	@Watch('_label')
	public watchLabel(value?: LabelWithExpertSlotPropType): void {
		this.applyLabel(value);
	}

	/**
	 * Defines the properties for a message rendered as Alert component.
	 */
	@Prop()
	public _msg?: Stringified<MsgPropType> = undefined;

	@Watch('_msg')
	public watchMsg(value?: Stringified<MsgPropType>): void {
		this.applyMsg(value);
	}

	/**
	 * Makes the input accept multiple inputs. Native multi-select rendering has significant
	 * accessibility limitations: screen readers often announce only the last selected option,
	 * and neither the number nor the identity of the selected options is perceivable without
	 * navigating all options. For accessible multiple selection, prefer a group of checkboxes.
	 * Behavior and screen reader support: see KNOWN_ISSUES.md.
	 */
	@Prop()
	public _multiple?: MultiplePropType = false;

	@Watch('_multiple')
	public watchMultiple(value?: MultiplePropType): void {
		this.applyMultiple(value);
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
	 * Defines the callback functions for input events.
	 */
	@Prop()
	public _on?: InputTypeOnDefault = undefined;

	@Watch('_on')
	public watchOn(value?: InputTypeOnDefault): void {
		this.applyOn(value);
	}

	/**
	 * Options the user can choose from.
	 */
	@Prop()
	public _options!: OptionsWithOptgroupPropType;

	@Watch('_options')
	public watchOptions(value?: OptionsWithOptgroupPropType): void {
		this.applyOptions(value);
	}

	/**
	 * Makes the input element required.
	 */
	@Prop()
	public _required?: RequiredPropType = false;

	@Watch('_required')
	public watchRequired(value?: RequiredPropType): void {
		this.applyRequired(value);
	}

	/**
	 * Maximum number of visible rows of the element.
	 */
	@Prop()
	public _rows?: RowsPropType = undefined;

	@Watch('_rows')
	public watchRows(value?: RowsPropType): void {
		this.applyRows(value);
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
	 * Defines which tab-index the primary element of the component has. (https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/tabindex)
	 */
	@Prop()
	public _tabIndex?: TabIndexPropType = undefined;

	@Watch('_tabIndex')
	public watchTabIndex(value?: TabIndexPropType): void {
		this.applyTabIndex(value);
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
	 * Shows if the input was touched by a user.
	 */
	@Prop({ mutable: true, reflect: true })
	public _touched?: TouchedPropType = false;

	@Watch('_touched')
	public watchTouched(value?: TouchedPropType): void {
		this.applyTouched(value);
	}

	/**
	 * Defines the value of the element.
	 */
	@Prop({ mutable: true, reflect: true })
	public _value?: Stringified<StencilUnknown[]> | Stringified<StencilUnknown> = undefined;

	@Watch('_value')
	public watchValue(value?: Stringified<StencilUnknown[]> | Stringified<StencilUnknown>): void {
		this.applyValue(value);
	}

	/**
	 * Defines which variant should be used for presentation.
	 */
	@Prop()
	public _variant?: VariantClassNamePropType = undefined;

	@Watch('_variant')
	public watchVariant(value?: VariantClassNamePropType): void {
		this.applyVariant(value);
	}

	/**
	 * Returns the selected values.
	 */
	@Method()
	public getValue(): Promise<StencilUnknown[] | StencilUnknown | undefined> {
		return Promise.resolve(this.getModelValue());
	}

	/**
	 * Returns a plain snapshot of the validity state of the native control. The snapshot does not
	 * update itself; it is `undefined` before the native control is rendered.
	 */
	@Method()
	public getValidity(): Promise<ValidityStateSnapshot | undefined> {
		return Promise.resolve(getValiditySnapshot(this.ctaRef.el));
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
	public click(): Promise<void> {
		return Promise.resolve();
	}

	public componentWillLoad(): void {
		this._touched = this._touched === true;
		this.watchAccessKey(this._accessKey);
		this.watchAriaDetails(this._ariaDetails);
		this.watchDisabled(this._disabled);
		this.watchHideLabel(this._hideLabel);
		this.watchHideMsg(this._hideMsg);
		this.watchHint(this._hint);
		this.watchIcons(this._icons);
		this.watchInfoPopover(this._infoPopover);
		this.watchLabel(this._label);
		this.watchMsg(this._msg);
		this.watchMultiple(this._multiple);
		this.watchName(this._name);
		this.watchOn(this._on);
		this.watchOptions(this._options);
		this.watchRequired(this._required);
		this.watchRows(this._rows);
		this.watchShortKey(this._shortKey);
		this.watchSyncValueBySelector(this._syncValueBySelector);
		this.watchTabIndex(this._tabIndex);
		this.watchTooltipAlign(this._tooltipAlign);
		this.watchTouched(this._touched);
		this.watchValue(this._value);
		this.watchVariant(this._variant);
	}

	public componentDidRender(): void {
		this.syncFormField();
	}

	public disconnectedCallback(): void {
		this.destroyFormField();
	}

	protected getAccessKeyProp(): string | undefined {
		return this._accessKey;
	}

	protected getShortKeyProp(): ShortKeyPropType | undefined {
		return this._shortKey;
	}

	/** The host keeps the class `kol-select`, which consumers of the element can select. */
	public render(): JSX.Element {
		return <Host class="kol-select">{this.renderSelectField()}</Host>;
	}
}
