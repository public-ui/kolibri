import type { JSX, VNode } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, State, Watch } from '@stencil/core';

import { translate } from '../../i18n';
import { ButtonFC } from '../../internal/functional-components/button/component';
import { createButtonItem } from '../../internal/functional-components/button/item';
import { FormFieldFC } from '../../internal/functional-components/form-field/component';
import { InputFC } from '../../internal/functional-components/form-field/input';
import { InputContainerFC } from '../../internal/functional-components/form-field/input-container';
import { getValiditySnapshot } from '../../internal/functional-components/form-field/validity';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import type { InputTextApi } from '../../internal/functional-components/input-text/api';
import { inputTextPropsConfig } from '../../internal/functional-components/input-text/api';
import { BaseTextInputWebComponent } from '../../internal/functional-components/text-input/base-web-component';
import { inputTextTypeProp, spellCheckProp, suggestionsProp } from '../../internal/props';
import type {
	AccessKeyPropType,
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
	InputTextTypePropType,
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
	SpellCheckPropType,
	Stringified,
	StringValuePropType,
	SuggestionsPropType,
	SyncValueBySelectorPropType,
	TooltipAlignPropType,
	TouchedPropType,
	ValidityStateSnapshot,
	VariantClassNamePropType,
} from '../../schema';
import { bem } from '../../schema/bem-registry';
import clsx from '../../utils/clsx';
import { createUniqueId } from '../../utils/dev.utils';
import { delegateClick, delegateFocus } from '../../utils/element-interaction';
import { createEventWithTarget, KolEvent } from '../../utils/events';

const textBem = bem.forBlock('kol-input-text');

/**
 * The **Text** input type creates an input field for plain text, search terms, URLs, or phone numbers.
 *
 * @slot - The label of the input field.
 * @slot expert - Custom label content, e.g. for rich text or icons. https://public-ui.github.io/docs/concepts/expert-slot
 */
@Component({
	tag: 'kol-input-text',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolInputText extends BaseTextInputWebComponent<InputTextApi> implements ClickableElement, FocusableElement, WebComponentInterface<InputTextApi> {
	@Element()
	protected readonly host?: HTMLKolInputTextElement;

	@State()
	public id = createUniqueId('input-text');

	/** Whether the info popover of the label is open. */
	@State()
	public infoPopoverOpen = false;

	@State()
	public inputHasFocus = false;

	private readonly clearButton = createButtonItem(() => this.host);

	private readonly translateClearSearch = translate('kol-clear-search');

	protected readonly propsConfig: PropsConfigShape = inputTextPropsConfig;

	public constructor() {
		super();
		this.initFormAssociation('text', this._name);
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
	 * Defines whether the browser should check the spelling and grammar.
	 */
	@Prop()
	public _spellCheck?: SpellCheckPropType = undefined;

	@Watch('_spellCheck')
	public watchSpellCheck(value?: SpellCheckPropType): void {
		this.applyProp(spellCheckProp, value);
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
	 * Defines either the type of the component or of the components interactive element.
	 */
	@Prop()
	public _type?: InputTextTypePropType = 'text';

	@Watch('_type')
	public watchType(value?: InputTextTypePropType): void {
		this.applyProp(inputTextTypeProp, value);
	}

	/**
	 * Defines the value of the element.
	 */
	@Prop({ mutable: true, reflect: true })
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
	 * Returns the current value.
	 */
	@Method()
	public getValue(): Promise<string | undefined> {
		return Promise.resolve(this.ctaRef.el?.value);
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
	public async click(): Promise<void> {
		return Promise.resolve();
	}

	/**
	 * Get selection start of internal element.
	 */
	@Method()
	public async selectionStart() {
		return Promise.resolve(this.ctaRef.el?.selectionStart);
	}

	/**
	 * Get selection end of internal element.
	 */
	@Method()
	public async selectionEnd() {
		return Promise.resolve(this.ctaRef.el?.selectionEnd);
	}

	/**
	 * Set selection start and end, and optional in which direction, of internal element; just like https://developer.mozilla.org/docs/Web/API/HTMLInputElement/setSelectionRange
	 */
	@Method()
	public setSelectionRange(selectionStart: number, selectionEnd: number, selectionDirection?: 'forward' | 'backward' | 'none'): Promise<void> {
		this.ctaRef.el?.setSelectionRange(selectionStart, selectionEnd, selectionDirection);
		return Promise.resolve();
	}

	/**
	 * Set selection start (and end = start) of internal element.
	 */
	@Method()
	public setSelectionStart(selectionStart: number): Promise<void> {
		this.ctaRef.el?.setSelectionRange(selectionStart, selectionStart);
		return Promise.resolve();
	}

	/**
	 * Add string at position of internal element; just like https://developer.mozilla.org/docs/Web/API/HTMLInputElement/setRangeText
	 */
	@Method()
	public setRangeText(
		replacement: string,
		selectionStart?: number,
		selectionEnd?: number,
		selectMode?: 'select' | 'start' | 'end' | 'preserve',
	): Promise<void> {
		if (selectionStart !== undefined && selectionEnd !== undefined) {
			this.ctaRef.el?.setRangeText(replacement, selectionStart, selectionEnd, selectMode);
		} else {
			this.ctaRef.el?.setRangeText(replacement);
		}
		return Promise.resolve();
	}

	public connectedCallback(): void {
		super.connectedCallback();
		this.clearButton.syncListeners();
	}
	public componentWillLoad(): void {
		this.unsetRenderProp('smartButton');
		this._touched = this._touched === true;
		this.watchAccessKey(this._accessKey);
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
		this.watchSpellCheck(this._spellCheck);
		this.watchSuggestions(this._suggestions);
		this.watchType(this._type);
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
		this.clearButton.syncListeners();
	}

	public disconnectedCallback(): void {
		this.clearButton.destroy();
		this.destroyTextInput();
	}

	/**
	 * Clears the value and sends `input` with the empty value; the `change` follows when the focus leaves the field.
	 * The native control is cleared at once, because Stencil re-renders asynchronously and `getValue()`
	 * and `event.target.value` have to match the value the events carry.
	 */
	private readonly handleClearButtonClick = (): void => {
		if (this._disabled || this._readOnly || !this.hasValue) {
			return;
		}

		const value = '';
		const detail = { name: this.getRenderProp('name'), value };

		// The clear button is disabled with the value; while it had the focus, that would read as leaving the field.
		this.ctaRef.el?.focus();
		this.enterValue(() => {
			this._value = value;
			if (this.ctaRef.el) {
				this.ctaRef.el.value = value;
			}
		});

		this.handleInput(createEventWithTarget(KolEvent.input, detail, this.ctaRef.el), value);
		this.holdChange(value);
	};

	/** The clear button of the search type; while the field is empty it stays in the DOM, hidden and disabled. */
	private getClearButton(): JSX.Element | null {
		if (this._disabled || this.getRenderProp('readOnly') || this.getRenderProp('type') !== 'search') {
			return null;
		}
		const canClear = this.hasValue;
		return (
			<ButtonFC
				{...this.clearButton.getFcProps(
					{
						_label: this.translateClearSearch,
						_icons: 'kolicon-cross',
						_hideLabel: true,
						_disabled: !canClear,
						_on: { onClick: this.handleClearButtonClick },
					},
					{
						class: clsx(textBem('clear-button'), 'kol-input-container__smart-button', {
							'kol-input-text__clear-button--hidden': !canClear,
						}),
					},
				)}
			/>
		);
	}

	public render(): JSX.Element {
		const type = this.getRenderProp('type');
		const { startAdornment, endAdornment } = this.getTextInputAdornments(this.getClearButton() as VNode | null);

		return (
			<Host>
				<FormFieldFC {...this.getTextFormFieldProps(clsx(textBem(), type))}>
					<InputContainerFC
						disabled={this.getRenderProp('disabled')}
						msg={this.getRenderProp('msg')}
						touched={this.getRenderProp('touched')}
						startAdornment={startAdornment}
						endAdornment={endAdornment}
					>
						<InputFC {...this.getTextInputProps({ type, spellcheck: this.getRenderProp('spellCheck'), suggestions: this.getRenderProp('suggestions') })} />
					</InputContainerFC>
				</FormFieldFC>
			</Host>
		);
	}
}
