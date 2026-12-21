import type { JSX, VNode } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, State, Watch } from '@stencil/core';

import { translate } from '../../i18n';
import { ButtonFC } from '../../internal/functional-components/button/component';
import { createButtonItem } from '../../internal/functional-components/button/item';
import { FormFieldFC } from '../../internal/functional-components/form-field/component';
import { InputFC } from '../../internal/functional-components/form-field/input';
import { InputContainerFC } from '../../internal/functional-components/form-field/input-container';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import type { InputPasswordApi } from '../../internal/functional-components/input-password/api';
import { inputPasswordPropsConfig } from '../../internal/functional-components/input-password/api';
import { BaseTextInputWebComponent } from '../../internal/functional-components/text-input/base-web-component';
import { visibilityToggleProp } from '../../internal/props';
import type {
	AccessKeyPropType,
	AllowMarkdownPropType,
	AriaDetailsPropType,
	AutoCompletePropType,
	ClickableElement,
	DisabledPropType,
	FocusableElement,
	FormFieldLabelInfoPopoverProps,
	HasCounterPropType,
	HideLabelPropType,
	HideMsgPropType,
	HintPropType,
	IconsHorizontalPropType,
	InputTypeOnDefault,
	InternalButtonProps,
	KolFocusOptions,
	LabelWithExpertSlotPropType,
	MaxLengthBehaviorPropType,
	MaxLengthPropType,
	MsgPropType,
	NamePropType,
	PatternPropType,
	PlaceholderPropType,
	ReadOnlyPropType,
	RequiredPropType,
	ShortKeyPropType,
	Stringified,
	StringValuePropType,
	SyncValueBySelectorPropType,
	TooltipAlignPropType,
	TouchedPropType,
	VariantClassNamePropType,
	VisibilityTogglePropType,
} from '../../schema';
import { devHint } from '../../schema';
import { bem } from '../../schema/bem-registry';
import clsx from '../../utils/clsx';
import { createUniqueId } from '../../utils/dev.utils';
import { delegateClick, delegateFocus } from '../../utils/element-interaction';

const passwordBem = bem.forBlock('kol-input-password');

/**
 * The **Password** input type creates an input field for passwords. The input is masked with dot symbols.
 *
 * @slot - The label of the input field.
 * @slot expert - Custom label content, e.g. for rich text or icons. https://public-ui.github.io/docs/concepts/expert-slot
 */
@Component({
	tag: 'kol-input-password',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolInputPassword
	extends BaseTextInputWebComponent<InputPasswordApi>
	implements ClickableElement, FocusableElement, WebComponentInterface<InputPasswordApi>
{
	@Element()
	protected readonly host?: HTMLKolInputPasswordElement;

	@State()
	public id = createUniqueId('input-password');

	/** Whether the info popover of the label is open. */
	@State()
	public infoPopoverOpen = false;

	@State()
	public inputHasFocus = false;

	@State()
	public passwordVisible = false;

	private readonly visibilityToggle = createButtonItem(() => this.host);

	private readonly translateHidePassword = translate('kol-hide-password');

	private readonly translateShowPassword = translate('kol-show-password');

	protected readonly propsConfig: PropsConfigShape = inputPasswordPropsConfig;

	public constructor() {
		super();
		this.initFormAssociation('password', this._name);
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
		this.applyAutoComplete(value);
		if (value === 'on') {
			devHint(`[KolInputPassword] The 'autocomplete' option should not be set to "on" for a password input field`);
		}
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
	 * Shows a character counter for the input element.
	 */
	@Prop()
	public _hasCounter?: HasCounterPropType = false;

	@Watch('_hasCounter')
	public watchHasCounter(value?: HasCounterPropType): void {
		this.applyHasCounter(value);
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
	 * Defines the maximum number of input characters.
	 */
	@Prop()
	public _maxLength?: MaxLengthPropType = undefined;

	@Watch('_maxLength')
	public watchMaxLength(value?: MaxLengthPropType): void {
		this.applyMaxLength(value);
	}

	/**
	 * Defines the behavior when maxLength is set. 'hard' sets the maxlength attribute, 'soft' shows a character counter without preventing input.
	 */
	@Prop()
	public _maxLengthBehavior?: MaxLengthBehaviorPropType = 'hard';

	@Watch('_maxLengthBehavior')
	public watchMaxLengthBehavior(value?: MaxLengthBehaviorPropType): void {
		this.applyMaxLengthBehavior(value);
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
	 * Defines a validation pattern for the input field.
	 */
	@Prop()
	public _pattern?: PatternPropType = undefined;

	@Watch('_pattern')
	public watchPattern(value?: PatternPropType): void {
		this.applyPattern(value);
	}

	/**
	 * Defines the placeholder for input field. To be shown when there's no value.
	 */
	@Prop()
	public _placeholder?: PlaceholderPropType = undefined;

	@Watch('_placeholder')
	public watchPlaceholder(value?: PlaceholderPropType): void {
		this.applyPlaceholder(value);
	}

	/**
	 * Makes the input element read only.
	 */
	@Prop()
	public _readOnly?: ReadOnlyPropType = false;

	@Watch('_readOnly')
	public watchReadOnly(value?: ReadOnlyPropType): void {
		this.applyReadOnly(value);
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
	 * Adds a visual shortcut hint after the label and instructs the screen reader to read the shortcut aloud.
	 */
	@Prop()
	public _shortKey?: ShortKeyPropType = undefined;

	@Watch('_shortKey')
	public watchShortKey(value?: ShortKeyPropType): void {
		this.applyShortKey(value);
	}

	/**
	 * Allows to add a button with an arbitrary action within the element (_hide-label only).
	 */
	@Prop()
	public _smartButton?: Stringified<InternalButtonProps> = undefined;

	@Watch('_smartButton')
	public watchSmartButton(value?: Stringified<InternalButtonProps>): void {
		this.applySmartButton(value);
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
	@Prop({ mutable: true })
	public _value?: StringValuePropType = undefined;

	@Watch('_value')
	public watchValue(value?: StringValuePropType): void {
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
	 * Activates the show password button
	 */
	@Prop()
	public _visibilityToggle?: VisibilityTogglePropType = false;

	@Watch('_visibilityToggle')
	public watchVisibilityToggle(value?: VisibilityTogglePropType): void {
		this.applyProp(visibilityToggleProp, value);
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

	public connectedCallback(): void {
		super.connectedCallback();
		this.visibilityToggle.syncListeners();
	}
	public componentWillLoad(): void {
		this.unsetRenderProp('smartButton');
		this._touched = this._touched === true;
		this.watchAccessKey(this._accessKey);
		this.watchAllowMarkdown(this._allowMarkdown);
		this.watchAriaDetails(this._ariaDetails);
		this.watchAutoComplete(this._autoComplete);
		this.watchDisabled(this._disabled);
		this.watchHasCounter(this._hasCounter);
		this.watchHideLabel(this._hideLabel);
		this.watchHideMsg(this._hideMsg);
		this.watchHint(this._hint);
		this.watchIcons(this._icons);
		this.watchInfoPopover(this._infoPopover);
		this.watchLabel(this._label);
		this.watchMaxLengthBehavior(this._maxLengthBehavior);
		this.watchMsg(this._msg);
		this.watchName(this._name);
		this.watchOn(this._on);
		this.watchShortKey(this._shortKey);
		this.watchSmartButton(this._smartButton);
		this.watchSyncValueBySelector(this._syncValueBySelector);
		this.watchTooltipAlign(this._tooltipAlign);
		this.watchTouched(this._touched);
		this.watchVariant(this._variant);
		this.initMaxLength(this._maxLength);
		this.watchPattern(this._pattern);
		this.watchPlaceholder(this._placeholder);
		this.watchReadOnly(this._readOnly);
		this.watchRequired(this._required);
		this.watchVisibilityToggle(this._visibilityToggle);
		this.initValue(this._value);
		this.initHasValue();
	}

	public componentDidLoad(): void {
		this.didLoadTextInput();
	}

	public componentDidUpdate(): void {
		this.didUpdateTextInput();
	}

	public componentDidRender(): void {
		this.syncFormField();
		this.visibilityToggle.syncListeners();
	}

	public disconnectedCallback(): void {
		this.visibilityToggle.destroy();
		this.destroyTextInput();
	}

	private readonly handleVisibilityToggle = (): void => {
		this.passwordVisible = !this.passwordVisible;
		this.ctaRef.el?.focus();
	};

	private getVisibilityToggle(): JSX.Element | null {
		if (!this.getRenderProp('visibilityToggle')) {
			return null;
		}
		return (
			<ButtonFC
				{...this.visibilityToggle.getFcProps(
					{
						_label: this.passwordVisible ? this.translateHidePassword : this.translateShowPassword,
						_icons: this.passwordVisible ? 'kolicon-eye-closed' : 'kolicon-eye',
						_hideLabel: true,
						_disabled: this._disabled,
						_on: { onClick: this.handleVisibilityToggle },
					},
					{
						class: clsx(passwordBem('password-toggle-button'), 'kol-input-container__smart-button'),
					},
				)}
			/>
		);
	}

	public render(): JSX.Element {
		const { startAdornment, endAdornment } = this.getTextInputAdornments(this.getVisibilityToggle() as VNode | null);

		return (
			<Host>
				<FormFieldFC {...this.getTextFormFieldProps(clsx(passwordBem(), 'password'))}>
					<InputContainerFC
						disabled={this.getRenderProp('disabled')}
						msg={this.getRenderProp('msg')}
						touched={this.getRenderProp('touched')}
						startAdornment={startAdornment}
						endAdornment={endAdornment}
					>
						<InputFC {...this.getTextInputProps({}, { type: this.getRenderProp('visibilityToggle') && this.passwordVisible ? 'text' : 'password' })} />
					</InputContainerFC>
				</FormFieldFC>
			</Host>
		);
	}
}
