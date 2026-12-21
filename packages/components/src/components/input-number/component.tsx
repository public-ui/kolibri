import type { JSX, VNode } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, State, Watch } from '@stencil/core';
import { getFeatureFlag } from 'adopted-style-sheets';

import { getInputAdornments } from '../../internal/functional-components/form-field/adornments';
import { BaseFormFieldWebComponent } from '../../internal/functional-components/form-field/base-web-component';
import { FormFieldFC } from '../../internal/functional-components/form-field/component';
import { InputFC, type InputFCProps } from '../../internal/functional-components/form-field/input';
import { InputContainerFC } from '../../internal/functional-components/form-field/input-container';
import type { NumberValueType } from '../../internal/functional-components/form-field/number-value';
import { getNumberValueType, parseInputNumberValue, remapNumberValue } from '../../internal/functional-components/form-field/number-value';
import { SuggestionsFC } from '../../internal/functional-components/form-field/suggestions';
import { submitFormOnEnter } from '../../internal/functional-components/form/controller';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import { IconFC } from '../../internal/functional-components/icon/component';
import type { InputNumberApi } from '../../internal/functional-components/input-number/api';
import { inputNumberPropsConfig } from '../../internal/functional-components/input-number/api';
import {
	accessKeyProp,
	autoCompleteProp,
	horizontalIconsProp,
	inputMaxProp,
	inputMinProp,
	inputNumberValueProp,
	placeholderProp,
	readOnlyProp,
	requiredProp,
	shortKeyProp,
	smartButtonProp,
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
	InternalButtonProps,
	KolFocusOptions,
	LabelWithExpertSlotPropType,
	MsgPropType,
	NamePropType,
	NumberString,
	PlaceholderPropType,
	ReadOnlyPropType,
	RequiredPropType,
	ShortKeyPropType,
	Stringified,
	SuggestionsPropType,
	SyncValueBySelectorPropType,
	TooltipAlignPropType,
	TouchedPropType,
	VariantClassNamePropType,
} from '../../schema';
import { bem } from '../../schema/bem-registry';
import { validateAccessAndShortKey } from '../../schema/validators/access-and-short-key';
import clsx from '../../utils/clsx';
import { createUniqueId } from '../../utils/dev.utils';
import { createCtaRef, delegateClick, delegateFocus } from '../../utils/element-interaction';

const numberBem = bem.forBlock('kol-input-number');
const STEP_BUTTON_CLASS = numberBem('step-button');

/** Focus moving between the input and a step button is no focus change of the field. */
const isStepButton = (target: EventTarget | null): boolean => (target as HTMLElement | null)?.classList?.contains(STEP_BUTTON_CLASS) === true;

/**
 * The **Number** input type creates an input field for numeric values. Use the `_min`, `_max`, and `_step` properties to restrict the accepted value range.
 *
 * @slot - The label of the input field.
 * @slot expert - Custom label content, e.g. for rich text or icons. https://public-ui.github.io/docs/concepts/expert-slot
 */
@Component({
	tag: 'kol-input-number',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolInputNumber
	extends BaseFormFieldWebComponent<InputNumberApi>
	implements ClickableElement, FocusableElement, WebComponentInterface<InputNumberApi>
{
	@Element()
	protected readonly host?: HTMLKolInputNumberElement;

	@State()
	public id = createUniqueId('input-number');

	/** Whether the info popover of the label is open. */
	@State()
	public infoPopoverOpen = false;

	@State()
	public inputHasFocus = false;

	protected readonly ctaRef = createCtaRef<HTMLInputElement>();

	/** Type in which `_value` was set; `getValue()` and the events return the value in this type. */
	private valueType: NumberValueType = 'null';

	/**
	 * Whether the field has a value, rendered as the root class `has-value`. It is a plain field, not
	 * state: it follows the initial value and every `change`, and the class follows with the next
	 * render (#11053).
	 */
	private hasValue = false;

	protected readonly propsConfig: PropsConfigShape = inputNumberPropsConfig;

	public constructor() {
		super();
		this.initFormAssociation('number', this._name);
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
	public _max?: number | NumberString = undefined;

	@Watch('_max')
	public watchMax(value?: number | NumberString): void {
		this.applyProp(inputMaxProp, value);
	}

	/**
	 * Defines the smallest possible input value.
	 */
	@Prop()
	public _min?: number | NumberString = undefined;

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
	 * Defines the placeholder for input field. To be shown when there's no value.
	 */
	@Prop()
	public _placeholder?: PlaceholderPropType = undefined;

	@Watch('_placeholder')
	public watchPlaceholder(value?: PlaceholderPropType): void {
		this.applyProp(placeholderProp, value);
	}

	/**
	 * Makes the input element read only.
	 */
	@Prop()
	public _readOnly?: ReadOnlyPropType = false;

	@Watch('_readOnly')
	public watchReadOnly(value?: ReadOnlyPropType): void {
		this.applyProp(readOnlyProp, value);
	}

	/**
	 * Makes the input element required.
	 */
	@Prop()
	public _required?: RequiredPropType = false;

	@Watch('_required')
	public watchRequired(value?: RequiredPropType): void {
		this.applyProp(requiredProp, value);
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
	public _value?: number | NumberString | null = undefined;

	/** A value reset to `null` keeps the remembered type. */
	@Watch('_value')
	public watchValue(value?: number | NumberString | null): void {
		this.applyProp(inputNumberValueProp, value);
		this.formAssociation.setFormAssociatedValue(this.getRenderProp('value') ?? null);
		if (value !== undefined && value !== null) {
			this.valueType = getNumberValueType(value);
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
	public getValue(): Promise<number | NumberString | null> {
		return Promise.resolve(this.remapValue(this.getRenderProp('value')));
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
		this.watchMax(this._max);
		this.watchMin(this._min);
		this.watchMsg(this._msg);
		this.watchName(this._name);
		this.watchOn(this._on);
		this.watchPlaceholder(this._placeholder);
		this.watchReadOnly(this._readOnly);
		this.watchRequired(this._required);
		this.watchShortKey(this._shortKey);
		this.watchSmartButton(this._smartButton);
		this.watchStep(this._step);
		this.watchSuggestions(this._suggestions);
		this.watchSyncValueBySelector(this._syncValueBySelector);
		this.watchTooltipAlign(this._tooltipAlign);
		this.watchTouched(this._touched);
		this.watchValue(this._value);
		this.watchVariant(this._variant);

		this.hasValue = Boolean(this.getRenderProp('value'));
	}

	public componentDidRender(): void {
		this.syncFormField();
	}

	public disconnectedCallback(): void {
		this.destroyFormField();
	}

	private remapValue(value?: number | null): number | NumberString | null {
		return remapNumberValue(value, this.valueType);
	}

	/** The value of the native input in the type in which `_value` was set. */
	private readInputValue(): number | NumberString | null {
		return this.remapValue(parseInputNumberValue(this.ctaRef.el?.value));
	}

	/** Writes the value before the input event is dispatched, so the watcher has run when listeners read it. */
	private readonly handleNumberInput = (event: Event): void => {
		this._value = this.readInputValue();
		this.handleInput(event, this._value);
	};

	private readonly handleNumberChange = (event: Event): void => {
		const value = this.readInputValue();
		this.handleChange(event, value);
		this.hasValue = Boolean(value);
	};

	private readonly handleNumberFocus = (event: FocusEvent): void => {
		if (!isStepButton(event.relatedTarget)) {
			this.handleFocus(event);
		}
	};

	private readonly handleNumberBlur = (event: FocusEvent): void => {
		if (!isStepButton(event.relatedTarget)) {
			this.handleBlur(event);
		}
	};

	/** Enter submits the surrounding `kol-form`, like in a native form. */
	private readonly handleNumberKeyDown = (event: KeyboardEvent): void => {
		this.handleKeyDown(event);
		submitFormOnEnter(event, { form: this.host, ref: this.ctaRef.el });
	};

	/** `stepUp()`/`stepDown()` fire no events, so the step sends `input` and `change` like the native spin buttons. */
	private step(event: MouseEvent, direction: 'down' | 'up'): void {
		if (direction === 'up') {
			this.ctaRef.el?.stepUp();
		} else {
			this.ctaRef.el?.stepDown();
		}
		this._value = this.readInputValue();
		this.handleInput(event, this._value);
		this.handleChange(event, this._value);
		this.hasValue = Boolean(this._value);
		this.ctaRef.el?.focus();
	}

	private readonly handleStepDown = (event: MouseEvent): void => {
		this.step(event, 'down');
	};

	private readonly handleStepUp = (event: MouseEvent): void => {
		this.step(event, 'up');
	};

	/** The theme decides with the feature flag `inputNumberButtons` whether the step buttons are shown. */
	private renderStepButton(direction: 'down' | 'up'): VNode | null {
		if (this._disabled || this._readOnly || getFeatureFlag('inputNumberButtons', this.host) === 'hide') {
			return null;
		}

		return (
			<button
				type="button"
				aria-hidden="true"
				tabIndex={-1}
				class={`${STEP_BUTTON_CLASS} ${STEP_BUTTON_CLASS}-${direction} kol-input-container__smart-button`}
				onClick={direction === 'up' ? this.handleStepUp : this.handleStepDown}
				disabled={this._disabled || this._readOnly}
			>
				<IconFC icons={direction === 'up' ? 'kolicon-plus' : 'kolicon-minus'} label="" />
			</button>
		) as VNode;
	}

	/**
	 * Props of the native `<input>` in a fixed key order; optional props are only passed when set. The
	 * rendered attributes keep their order and presence, which the hydrate snapshot pins. Unset numbers
	 * are `null`, so the first render writes their empty value.
	 */
	private getInputProps(): InputFCProps {
		const id = this.id;
		const accessKey = this.getRenderProp('accessKey');
		const placeholder = this.getRenderProp('placeholder');
		const shortKey = this.getRenderProp('shortKey');
		const suggestions = this.getRenderProp('suggestions');
		const { ariaDescribedBy, hasError } = this.getAria();

		return {
			id,
			hideLabel: this.getRenderProp('hideLabel'),
			label: this.getRenderProp('label'),
			disabled: this.getRenderProp('disabled'),
			// The name prop defaults to `''`; an unnamed field renders no `name` attribute.
			name: this.getRenderProp('name') || undefined,
			...(accessKey ? { accessKey } : {}),
			value: this.getRenderProp('value') ?? null,
			required: this.getRenderProp('required'),
			...(placeholder !== undefined ? { placeholder } : {}),
			autoComplete: this.getRenderProp('autoComplete'),
			readonly: this.getRenderProp('readOnly'),
			min: this.getRenderProp('min') ?? null,
			max: this.getRenderProp('max') ?? null,
			step: this.getRenderProp('step') ?? null,
			touched: this.getRenderProp('touched'),
			msg: this.getRenderProp('msg'),
			...(shortKey ? { 'aria-keyshortcuts': shortKey } : {}),
			...(suggestions.length > 0 ? { suggestions: (<SuggestionsFC id={id} suggestions={suggestions} />) as VNode } : {}),
			ref: this.ctaRef,
			type: 'number',
			onBlur: this.handleNumberBlur,
			onChange: this.handleNumberChange,
			onClick: this.handleClick,
			onFocus: this.handleNumberFocus,
			onInput: this.handleNumberInput,
			onKeyDown: this.handleNumberKeyDown,
			ariaDescribedBy,
			'aria-invalid': hasError ? 'true' : undefined,
		};
	}

	public render(): JSX.Element {
		const disabled = this.getRenderProp('disabled');
		const { startAdornment, endAdornment } = getInputAdornments({
			icons: this.getRenderProp('icons'),
			smartButton: this.getSmartButtonFcProps(this.getRenderProp('smartButton') as InternalButtonProps | undefined, disabled),
			startAdornment: this.renderStepButton('down'),
			endAdornment: this.renderStepButton('up'),
		});

		return (
			<Host>
				<FormFieldFC
					{...this.getFormFieldProps({
						class: clsx(numberBem(), 'number', {
							'has-value': this.hasValue,
						}),
						accessKey: this.getRenderProp('accessKey') || undefined,
						shortKey: this.getRenderProp('shortKey') || undefined,
						variant: this.getRenderProp('variant'),
						required: this.getRenderProp('required'),
						readOnly: this.getRenderProp('readOnly'),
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
