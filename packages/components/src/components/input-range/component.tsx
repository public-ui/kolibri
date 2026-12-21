import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, State, Watch } from '@stencil/core';

import { getInputAdornments } from '../../internal/functional-components/form-field/adornments';
import { BaseFormFieldWebComponent } from '../../internal/functional-components/form-field/base-web-component';
import { FormFieldFC } from '../../internal/functional-components/form-field/component';
import { InputFC, type InputFCProps } from '../../internal/functional-components/form-field/input';
import { InputContainerFC } from '../../internal/functional-components/form-field/input-container';
import { clampRangeValue, getNumberValueType, remapNumberValue } from '../../internal/functional-components/form-field/number-value';
import { SuggestionsFC } from '../../internal/functional-components/form-field/suggestions';
import { submitFormOnEnter } from '../../internal/functional-components/form/controller';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import type { InputRangeApi } from '../../internal/functional-components/input-range/api';
import { inputRangePropsConfig } from '../../internal/functional-components/input-range/api';
import {
	BEM_CLASS_INPUT_RANGE__INPUT_NUMBER,
	BEM_CLASS_INPUT_RANGE__INPUT_RANGE,
	InputRangeInputsFC,
} from '../../internal/functional-components/input-range/component';
import {
	accessKeyProp,
	autoCompleteProp,
	horizontalIconsProp,
	inputMaxProp,
	inputMinProp,
	inputNumberValueProp,
	shortKeyProp,
	stepProp,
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
	KolFocusOptions,
	LabelWithExpertSlotPropType,
	MsgPropType,
	NamePropType,
	NumberString,
	ShortKeyPropType,
	Stringified,
	SuggestionsPropType,
	SyncValueBySelectorPropType,
	TooltipAlignPropType,
	TouchedPropType,
	VariantClassNamePropType,
} from '../../schema';
import { validateAccessAndShortKey } from '../../schema/validators/access-and-short-key';
import { createRelatedUniqueId, createUniqueId } from '../../utils/dev.utils';
import { createCtaRef, delegateClick, delegateFocus } from '../../utils/element-interaction';

/**
 * The **Range** input type creates a slider control for selecting a numeric value within a defined range. Use the `_min`, `_max`, and `_step` properties to configure the range and step size.
 *
 * Like a native range input, the field always has a value: without `_value` it starts at the middle of the range and reports it as its value and form value.
 *
 * @slot - The label of the input field.
 * @slot expert - Custom label content, e.g. for rich text or icons. https://public-ui.github.io/docs/concepts/expert-slot
 */
@Component({
	tag: 'kol-input-range',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolInputRange
	extends BaseFormFieldWebComponent<InputRangeApi>
	implements ClickableElement, FocusableElement, WebComponentInterface<InputRangeApi>
{
	@Element()
	protected readonly host?: HTMLKolInputRangeElement;

	@State()
	public id = createUniqueId('input-range');

	/** Whether the info popover of the label is open. */
	@State()
	public infoPopoverOpen = false;

	@State()
	public inputHasFocus = false;

	/** The number input: the target of `focus()`, `click()` and `getValue()`. */
	protected readonly ctaRef = createCtaRef<HTMLInputElement>();

	private rangeRef?: HTMLInputElement;

	/** Whether `_value` was set as a string; `getValue()` and the events return the value in this type. */
	private valueIsNumberString = false;

	protected readonly propsConfig: PropsConfigShape = inputRangePropsConfig;

	public constructor() {
		super();
		this.initFormAssociation('range', this._name);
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
	 * Defines the maximum value of the element.
	 */
	@Prop()
	public _max?: number | NumberString = 100;

	@Watch('_max')
	public watchMax(value?: number | NumberString): void {
		this.applyProp(inputMaxProp, value);
	}

	/**
	 * Defines the smallest possible input value.
	 */
	@Prop()
	public _min?: number | NumberString = 0;

	@Watch('_min')
	public watchMin(value?: number | NumberString): void {
		this.applyProp(inputMinProp, value);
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
	 * Defines the step size for value changes.
	 */
	@Prop()
	public _step?: number | NumberString = undefined;

	@Watch('_step')
	public watchStep(value?: number | NumberString): void {
		this.applyProp(stepProp, value);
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
	@Prop({ mutable: true, reflect: true })
	public _value?: number | NumberString = undefined;

	@Watch('_value')
	public watchValue(value?: number | NumberString | null): void {
		this.applyProp(inputNumberValueProp, value);
		this.formAssociation.setFormAssociatedValue(this.getRenderProp('value') ?? null);
		if (value !== undefined) {
			this.valueIsNumberString = getNumberValueType(value) === 'NumberString';
		}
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
	public getValue(): Promise<number | NumberString | undefined> {
		if (this.ctaRef.el !== undefined) {
			return Promise.resolve(this.readValue(this.ctaRef.el.value));
		}
		return Promise.resolve(undefined);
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
		// The bounds start at the defaults of `_min` and `_max`, so an ignored invalid value keeps them (#11077).
		this.setRenderProp('min', 0);
		this.setRenderProp('max', 100);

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
		this.watchMax(this._max);
		this.watchMin(this._min);
		this.watchMsg(this._msg);
		this.watchName(this._name);
		this.watchOn(this._on);
		this.watchShortKey(this._shortKey);
		this.watchStep(this._step);
		this.watchSuggestions(this._suggestions);
		this.watchSyncValueBySelector(this._syncValueBySelector);
		this.watchTooltipAlign(this._tooltipAlign);
		this.watchTouched(this._touched);
		this.watchValue(this._value);
		this.watchVariant(this._variant);
	}

	/** Without a value the field takes the value of the native range input, which the browser sets to the middle of the range. */
	public componentDidLoad(): void {
		if (!this._value && this.rangeRef?.value) {
			this._value = parseFloat(this.rangeRef.value);
		}
	}

	public componentDidRender(): void {
		this.syncFormField();
	}

	public disconnectedCallback(): void {
		this.destroyFormField();
	}

	/** The clamped value of a native input in the type in which `_value` was set. */
	private readValue(raw: string): number | NumberString {
		const value = clampRangeValue(raw, this.getRenderProp('min'), this.getRenderProp('max'));
		return remapNumberValue(value, this.valueIsNumberString ? 'NumberString' : 'number') ?? value;
	}

	/**
	 * Both inputs show the same value while the user enters it: the slider writes `_value`, which renders
	 * the number input, and the number input moves the slider directly, so the typed text stays as it is
	 * until `change` writes `_value`.
	 */
	private readonly handleRangeInput = (event: Event): void => {
		const target = event.target as HTMLInputElement;
		const value = this.readValue(target.value);
		if (target === this.rangeRef) {
			this._value = value;
		} else if (this.rangeRef && Number.isFinite(Number(value))) {
			this.rangeRef.value = String(value);
		}
		this.handleInput(event, value);
	};

	private readonly handleRangeChange = (event: Event): void => {
		const value = this.readValue((event.target as HTMLInputElement).value);
		this._value = value;
		this.handleChange(event, value);
	};

	/** Enter in the number input submits the surrounding `kol-form`, like in a native form. */
	private readonly handleNumberKeyDown = (event: KeyboardEvent): void => {
		this.handleKeyDown(event);
		submitFormOnEnter(event, { form: this.host, ref: this.ctaRef.el });
	};

	private readonly setRangeRef = (element?: HTMLInputElement): void => {
		if (element) {
			this.rangeRef = element;
		}
	};

	/**
	 * Props both native inputs share, in a fixed key order; the input-specific props follow in the JSX
	 * and the ARIA props come last, and optional props are only passed when set. The rendered attributes
	 * keep their order and presence, which the hydrate snapshot pins.
	 */
	private getSharedInputProps(): InputFCProps {
		const accessKey = this.getRenderProp('accessKey');
		const shortKey = this.getRenderProp('shortKey');

		return {
			id: this.id,
			hideLabel: this.getRenderProp('hideLabel'),
			label: this.getRenderProp('label'),
			disabled: this.getRenderProp('disabled'),
			name: undefined,
			...(accessKey ? { accessKey } : {}),
			// Unset numbers are `null`: the first render then writes the empty value, and the
			// range input takes the middle of its range, which `componentDidLoad` reads as the initial value.
			value: this.getRenderProp('value') ?? null,
			autoComplete: this.getRenderProp('autoComplete'),
			min: this.getRenderProp('min') ?? null,
			max: this.getRenderProp('max') ?? null,
			step: this.getRenderProp('step') ?? null,
			touched: this.getRenderProp('touched'),
			msg: this.getRenderProp('msg'),
			...(shortKey ? { 'aria-keyshortcuts': shortKey } : {}),
			onBlur: this.handleBlur,
			onChange: this.handleRangeChange,
			onClick: this.handleClick,
			onFocus: this.handleFocus,
			onInput: this.handleRangeInput,
			onKeyDown: this.handleKeyDown,
		};
	}

	public render(): JSX.Element {
		const disabled = this.getRenderProp('disabled');
		const name = this.getRenderProp('name');
		const min = this.getRenderProp('min');
		const max = this.getRenderProp('max');
		const suggestions = this.getRenderProp('suggestions');
		const hasSuggestions = suggestions.length > 0;
		const list = hasSuggestions ? createRelatedUniqueId(this.id, 'list') : undefined;
		const shared = this.getSharedInputProps();
		const { ariaDescribedBy, hasError } = this.getAria();
		const ariaInvalid = hasError ? 'true' : undefined;
		const { startAdornment, endAdornment } = getInputAdornments({ icons: this.getRenderProp('icons') });

		return (
			<Host>
				<FormFieldFC
					{...this.getFormFieldProps({
						class: 'kol-input-range range',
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
						<InputRangeInputsFC max={max} min={min}>
							<InputFC
								{...shared}
								class={BEM_CLASS_INPUT_RANGE__INPUT_RANGE}
								name={name ? `${name}-range` : undefined}
								list={list}
								type="range"
								tabIndex={-1}
								id={undefined}
								accessKey={undefined}
								aria-hidden="true"
								ref={this.setRangeRef}
								ariaDescribedBy={ariaDescribedBy}
								aria-invalid={ariaInvalid}
							/>
							<InputFC
								{...shared}
								class={BEM_CLASS_INPUT_RANGE__INPUT_NUMBER}
								name={name ? `${name}-number` : undefined}
								list={list}
								type="number"
								ref={this.ctaRef}
								onKeyDown={this.handleNumberKeyDown}
								ariaDescribedBy={ariaDescribedBy}
								aria-invalid={ariaInvalid}
							/>
						</InputRangeInputsFC>
						{hasSuggestions && <SuggestionsFC id={this.id} suggestions={suggestions} />}
					</InputContainerFC>
				</FormFieldFC>
			</Host>
		);
	}
}
