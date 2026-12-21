import type { JSX, VNode } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, State, Watch } from '@stencil/core';

import { getInputAdornments } from '../../internal/functional-components/form-field/adornments';
import { BaseFormFieldWebComponent } from '../../internal/functional-components/form-field/base-web-component';
import { FormFieldFC } from '../../internal/functional-components/form-field/component';
import { InputFC, type InputFCProps } from '../../internal/functional-components/form-field/input';
import { InputContainerFC } from '../../internal/functional-components/form-field/input-container';
import { SuggestionsFC } from '../../internal/functional-components/form-field/suggestions';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import type { InputColorApi } from '../../internal/functional-components/input-color/api';
import { inputColorPropsConfig } from '../../internal/functional-components/input-color/api';
import {
	accessKeyProp,
	autoCompleteProp,
	horizontalIconsProp,
	shortKeyProp,
	smartButtonProp,
	stringValueProp,
	suggestionsProp,
	variantProp,
} from '../../internal/props';
import type {
	AccessKeyPropType,
	AllowMarkdownPropType,
	AriaDetailsPropType,
	AutoCompletePropType,
	ClickableElement,
	DisabledPropType,
	FocusableElement,
	FormFieldLabelInfoPopoverProps,
	HideLabelPropType,
	HideMsgPropType,
	HintPropType,
	IconsHorizontalPropType,
	InputTypeOnDefault,
	InternalButtonProps,
	KolFocusOptions,
	LabelWithExpertSlotPropType,
	MsgPropType,
	NamePropType,
	ShortKeyPropType,
	Stringified,
	StringValuePropType,
	SuggestionsPropType,
	SyncValueBySelectorPropType,
	TooltipAlignPropType,
	TouchedPropType,
	VariantClassNamePropType,
} from '../../schema';
import { bem } from '../../schema/bem-registry';
import { validateAccessAndShortKey } from '../../schema/validators/access-and-short-key';
import { createUniqueId } from '../../utils/dev.utils';
import { createCtaRef, delegateClick, delegateFocus } from '../../utils/element-interaction';

const colorBem = bem.forBlock('kol-input-color');

/**
 * The **Color** input type creates a selection field for defining any color. The color can be entered in hexadecimal, RGB, or HSL notation. It is possible to select a color via a picker or by entering exact color values.
 *
 * @slot - The label of the input field.
 */
@Component({
	tag: 'kol-input-color',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolInputColor
	extends BaseFormFieldWebComponent<InputColorApi>
	implements ClickableElement, FocusableElement, WebComponentInterface<InputColorApi>
{
	@Element()
	protected readonly host?: HTMLKolInputColorElement;

	@State()
	public id = createUniqueId('input-color');

	/** Whether the info popover of the label is open. */
	@State()
	public infoPopoverOpen = false;

	@State()
	public inputHasFocus = false;

	protected readonly ctaRef = createCtaRef<HTMLInputElement>();

	protected readonly propsConfig: PropsConfigShape = inputColorPropsConfig;

	public constructor() {
		super();
		this.initFormAssociation('color', this._name);
	}

	/**
	 * Defines the key combination that can be used to trigger or focus the component's interactive element.
	 */
	@Prop()
	public _accessKey?: AccessKeyPropType = undefined;

	@Watch('_accessKey')
	public watchAccessKey(value?: AccessKeyPropType): void {
		this.applyProp(accessKeyProp, value);
		validateAccessAndShortKey(value, this._shortKey);
	}

	/**
	 * Defines whether the label is rendered as the Markdown subset documented on `AllowMarkdownPropType`.
	 * @deprecated Plain text is backward-compatible with markdown and markdown semantics render as HTML directly, so the property is removed in v5.
	 */
	@Prop()
	public _allowMarkdown?: AllowMarkdownPropType = false;

	@Watch('_allowMarkdown')
	public watchAllowMarkdown(value?: AllowMarkdownPropType): void {
		this.applyAllowMarkdown(value);
	}

	/**
	 * References an external element by ID that provides accessible details for this input.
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
	 * Defines whether the input can be auto-completed.
	 */
	@Prop()
	public _autoComplete?: AutoCompletePropType = 'off';

	@Watch('_autoComplete')
	public watchAutoComplete(value?: AutoCompletePropType): void {
		this.applyProp(autoCompleteProp, value);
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
		this.applyProp(horizontalIconsProp, value);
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
	 * Adds a visual shortcut hint after the label and instructs the screen reader to read the shortcut aloud.
	 */
	@Prop()
	public _shortKey?: ShortKeyPropType = undefined;

	@Watch('_shortKey')
	public watchShortKey(value?: ShortKeyPropType): void {
		this.applyProp(shortKeyProp, value);
		validateAccessAndShortKey(this._accessKey, value);
	}

	/**
	 * Allows to add a button with an arbitrary action within the element (_hide-label only).
	 */
	@Prop()
	public _smartButton?: Stringified<InternalButtonProps> = undefined;

	@Watch('_smartButton')
	public watchSmartButton(value?: Stringified<InternalButtonProps>): void {
		if (value === undefined || value === null) {
			this.unsetRenderProp('smartButton');
		} else {
			this.applyProp(smartButtonProp, value);
		}
	}

	/**
	 * Suggestions to provide for the input.
	 */
	@Prop()
	public _suggestions?: SuggestionsPropType = undefined;

	@Watch('_suggestions')
	public watchSuggestions(value?: SuggestionsPropType): void {
		this.applyProp(suggestionsProp, value);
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
	@Prop()
	public _value?: StringValuePropType = undefined;

	@Watch('_value')
	public watchValue(value?: StringValuePropType): void {
		this.applyProp(stringValueProp, value);
		this.formAssociation.setFormAssociatedValue(this.getRenderProp('value'));
	}

	/**
	 * Defines which variant should be used for presentation.
	 */
	@Prop()
	public _variant?: VariantClassNamePropType = undefined;

	@Watch('_variant')
	public watchVariant(value?: VariantClassNamePropType): void {
		this.applyProp(variantProp, value);
	}

	/**
	 * Returns the current value.
	 */
	@Method()
	public getValue(): Promise<string | undefined> {
		return Promise.resolve(this.ctaRef.el?.value);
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

	public componentWillLoad(): void {
		// Without `_smartButton` no button is rendered, so the seeded default must not survive.
		this.unsetRenderProp('smartButton');

		this._touched = this._touched === true;
		this.watchAccessKey(this._accessKey);
		this.watchAllowMarkdown(this._allowMarkdown);
		this.watchAriaDetails(this._ariaDetails);
		this.watchAutoComplete(this._autoComplete);
		this.watchDisabled(this._disabled);
		this.watchHideLabel(this._hideLabel);
		this.watchHideMsg(this._hideMsg);
		this.watchHint(this._hint);
		this.watchIcons(this._icons);
		this.watchInfoPopover(this._infoPopover);
		this.watchLabel(this._label);
		this.watchMsg(this._msg);
		this.watchName(this._name);
		this.watchOn(this._on);
		this.watchShortKey(this._shortKey);
		this.watchSmartButton(this._smartButton);
		this.watchSuggestions(this._suggestions);
		this.watchSyncValueBySelector(this._syncValueBySelector);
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

	/** The value is kept without a re-render: the native control already shows it. */
	private readonly handleColorInput = (event: Event): void => {
		const value = (event.target as HTMLInputElement).value;
		this.setRenderProp('value', value);
		if (this.ctaRef.el) {
			this.ctaRef.el.value = value;
		}
		this.handleInput(event);
	};

	private getInputProps(): InputFCProps {
		const id = this.id;
		const name = this.getRenderProp('name');
		const accessKey = this.getRenderProp('accessKey');
		const shortKey = this.getRenderProp('shortKey');
		const suggestions = this.getRenderProp('suggestions');
		const { ariaDescribedBy, hasError } = this.getAria();

		return {
			id,
			hideLabel: this.getRenderProp('hideLabel'),
			label: this.getRenderProp('label'),
			disabled: this.getRenderProp('disabled'),
			name: name ? `${name}-color` : undefined,
			...(accessKey ? { accessKey } : {}),
			value: this.getRenderProp('value'),
			autoComplete: this.getRenderProp('autoComplete'),
			touched: this.getRenderProp('touched'),
			msg: this.getRenderProp('msg'),
			...(shortKey ? { 'aria-keyshortcuts': shortKey } : {}),
			suggestions: suggestions.length > 0 ? ((<SuggestionsFC id={id} suggestions={suggestions} />) as VNode) : undefined,
			class: colorBem('input', { color: true }),
			onBlur: this.handleBlur,
			onChange: this.handleChange,
			onClick: this.handleClick,
			onFocus: this.handleFocus,
			onInput: this.handleColorInput,
			onKeyDown: this.handleKeyDown,
			ref: this.ctaRef,
			type: 'color',
			ariaDescribedBy,
			'aria-invalid': hasError ? 'true' : undefined,
		};
	}

	public render(): JSX.Element {
		const disabled = this.getRenderProp('disabled');
		const { startAdornment, endAdornment } = getInputAdornments({
			icons: this.getRenderProp('icons'),
			smartButton: this.getSmartButtonFcProps(this.getRenderProp('smartButton') as InternalButtonProps | undefined, disabled),
		});

		return (
			<Host>
				<FormFieldFC
					{...this.getFormFieldProps({
						class: colorBem(),
						accessKey: this.getRenderProp('accessKey') || undefined,
						shortKey: this.getRenderProp('shortKey') || undefined,
						variant: this.getRenderProp('variant'),
					})}
				>
					<InputContainerFC
						disabled={disabled}
						msg={this.getRenderProp('msg')}
						touched={this.getRenderProp('touched')}
						startAdornment={startAdornment}
						endAdornment={endAdornment}
					>
						<InputFC {...this.getInputProps()} />
					</InputContainerFC>
				</FormFieldFC>
			</Host>
		);
	}
}
