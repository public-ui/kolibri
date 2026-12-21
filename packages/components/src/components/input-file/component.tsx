import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, State, Watch } from '@stencil/core';

import { translate } from '../../i18n';
import { ButtonFC } from '../../internal/functional-components/button/component';
import { createButtonItem } from '../../internal/functional-components/button/item';
import { getInputAdornments } from '../../internal/functional-components/form-field/adornments';
import { BaseFormFieldWebComponent } from '../../internal/functional-components/form-field/base-web-component';
import { FormFieldFC } from '../../internal/functional-components/form-field/component';
import { getFileNames } from '../../internal/functional-components/form-field/file-value';
import { InputFC, type InputFCProps } from '../../internal/functional-components/form-field/input';
import { InputContainerFC } from '../../internal/functional-components/form-field/input-container';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import type { InputFileApi } from '../../internal/functional-components/input-file/api';
import { inputFilePropsConfig } from '../../internal/functional-components/input-file/api';
import { BEM_CLASS_INPUT_CONTAINER__BUTTON, InputFileNameFC } from '../../internal/functional-components/input-file/component';
import { acceptProp, accessKeyProp, horizontalIconsProp, multipleProp, requiredProp, shortKeyProp, smartButtonProp, variantProp } from '../../internal/props';
import type {
	AcceptPropType,
	AccessKeyPropType,
	AllowMarkdownPropType,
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
	InternalButtonProps,
	KolFocusOptions,
	LabelWithExpertSlotPropType,
	MsgPropType,
	MultiplePropType,
	NamePropType,
	RequiredPropType,
	ShortKeyPropType,
	Stringified,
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

const fileBem = bem.forBlock('kol-input-file');

/**
 * The **File** input type creates an input field for file uploads. One or multiple files can be selected and submitted with a form.
 *
 * @slot - The label of the input field.
 */
@Component({
	tag: 'kol-input-file',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolInputFile extends BaseFormFieldWebComponent<InputFileApi> implements ClickableElement, FocusableElement, WebComponentInterface<InputFileApi> {
	@Element()
	protected readonly host?: HTMLKolInputFileElement;

	@State()
	public id = createUniqueId('input-file');

	/** Whether the info popover of the label is open. */
	@State()
	public infoPopoverOpen = false;

	@State()
	public inputHasFocus = false;

	private readonly translateFilenameText = translate('kol-filename-text');

	@State()
	private filename: string = this.translateFilenameText;

	/** Set by a selection in the file dialog and cleared by `reset()`; a drop does not set it (#10865). */
	@State()
	private hasFileSelected = false;

	@State()
	private isDragover = false;

	protected readonly ctaRef = createCtaRef<HTMLInputElement>();

	private readonly translateDataBrowseText = translate('kol-data-browse-text');

	private readonly browseButton = createButtonItem(() => this.host);

	protected readonly propsConfig: PropsConfigShape = inputFilePropsConfig;

	public constructor() {
		super();
		this.initFormAssociation('file', this._name);
	}

	/**
	 * Defines which file formats are accepted.
	 */
	@Prop()
	public _accept?: AcceptPropType = undefined;

	@Watch('_accept')
	public watchAccept(value?: AcceptPropType): void {
		this.applyProp(acceptProp, value);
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
	 * Makes the input accept multiple inputs.
	 */
	@Prop()
	public _multiple?: MultiplePropType = false;

	@Watch('_multiple')
	public watchMultiple(value?: MultiplePropType): void {
		this.applyProp(multipleProp, value);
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
	public getValue(): Promise<FileList | null | undefined> {
		return Promise.resolve(this.ctaRef.el?.files);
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
	 * Resets the component's value.
	 */
	@Method()
	public reset(): Promise<void> {
		this.formAssociation.setFormAssociatedValue('');
		this.filename = this.translateFilenameText;
		this.hasFileSelected = false;

		if (this.ctaRef.el) {
			this.ctaRef.el.value = '';
		}
		return Promise.resolve();
	}

	public componentWillLoad(): void {
		// Without `_smartButton` no button is rendered, so the seeded default must not survive.
		this.unsetRenderProp('smartButton');

		this._touched = this._touched === true;
		this.watchAccept(this._accept);
		this.watchAccessKey(this._accessKey);
		this.watchAllowMarkdown(this._allowMarkdown);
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
		this.watchRequired(this._required);
		this.watchShortKey(this._shortKey);
		this.watchSmartButton(this._smartButton);
		this.watchSyncValueBySelector(this._syncValueBySelector);
		this.watchTooltipAlign(this._tooltipAlign);
		this.watchTouched(this._touched);
		this.watchVariant(this._variant);
	}

	public componentDidRender(): void {
		this.browseButton.syncListeners();
		this.syncFormField();
	}

	public disconnectedCallback(): void {
		this.browseButton.destroy();
		this.destroyFormField();
	}

	private readonly handleFileChange = (event: Event): void => {
		if (this.ctaRef.el instanceof HTMLInputElement && this.ctaRef.el.type === 'file') {
			const files = this.ctaRef.el.files;
			this.hasFileSelected = !!files?.length;
			this.filename = getFileNames(files) ?? this.translateFilenameText;

			this.handleChange(event, files);
			this.formAssociation.setFormAssociatedValue(files);
		}
	};

	private readonly handleFileInput = (event: Event): void => {
		if (this.ctaRef.el instanceof HTMLInputElement && this.ctaRef.el.type === 'file') {
			this.handleInput(event, this.ctaRef.el.files);
		}
	};

	/*
	 * The drag listeners sit on the input container, not on the `<input disabled>` inside it, so the
	 * native disabled state does not stop them: without this guard a disabled file input still
	 * highlights as a drop zone and still accepts dropped files.
	 */
	private isDisabled = (): boolean => this._disabled === true;

	private readonly handleDragOver = (event: DragEvent): void => {
		if (this.isDisabled()) {
			return;
		}
		event.preventDefault();
		this.isDragover = true;
	};

	private readonly handleDragLeave = (): void => {
		this.isDragover = false;
	};

	/** A drop emits `change` before `input` and does not set `hasFileSelected`, unlike a selection in the dialog (#10865). */
	private readonly handleDrop = (event: DragEvent): void => {
		if (this.isDisabled()) {
			return;
		}
		event.preventDefault();
		if (!this.ctaRef.el) {
			return;
		}
		this.isDragover = false;
		if (event.dataTransfer?.files.length) {
			let files = event.dataTransfer.files;
			if (!this._multiple && files.length > 1) {
				const newDataTransfer = new DataTransfer();
				newDataTransfer.items.add(files[0]);
				files = newDataTransfer.files;
			}
			this.ctaRef.el.files = files;

			this.filename = getFileNames(files) ?? this.translateFilenameText;
			this.formAssociation.setFormAssociatedValue(files);
			this.handleChange(event, files);
			this.handleInput(event, files);
		}
	};

	/**
	 * Props of the native `<input>` in a fixed key order; optional props are only passed when set. The
	 * rendered attributes keep their order and presence, which the hydrate snapshot pins.
	 */
	private getInputProps(): InputFCProps {
		const accessKey = this.getRenderProp('accessKey');
		const shortKey = this.getRenderProp('shortKey');
		const { ariaDescribedBy, hasError } = this.getAria();

		return {
			id: this.id,
			hideLabel: this.getRenderProp('hideLabel'),
			label: this.getRenderProp('label'),
			disabled: this.getRenderProp('disabled'),
			// The name prop defaults to `''`; an unnamed field renders no `name` attribute.
			name: this.getRenderProp('name') || undefined,
			...(accessKey ? { accessKey } : {}),
			required: this.getRenderProp('required'),
			multiple: this.getRenderProp('multiple'),
			touched: this.getRenderProp('touched'),
			msg: this.getRenderProp('msg'),
			...(shortKey ? { 'aria-keyshortcuts': shortKey } : {}),
			ref: this.ctaRef,
			type: 'file',
			accept: this.getRenderProp('accept'),
			onBlur: this.handleBlur,
			onChange: this.handleFileChange,
			onClick: this.handleClick,
			onFocus: this.handleFocus,
			onInput: this.handleFileInput,
			onKeyDown: this.handleKeyDown,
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
						class: clsx(fileBem(), 'file'),
						accessKey: this.getRenderProp('accessKey') || undefined,
						shortKey: this.getRenderProp('shortKey') || undefined,
						variant: this.getRenderProp('variant'),
						required: this.getRenderProp('required'),
					})}
				>
					<InputContainerFC
						class={{ 'kol-input-container--is-dragover': this.isDragover }}
						disabled={disabled}
						msg={this.getRenderProp('msg')}
						touched={this.getRenderProp('touched')}
						startAdornment={startAdornment}
						endAdornment={endAdornment}
						onDragOver={this.handleDragOver}
						onDragLeave={this.handleDragLeave}
						onDrop={this.handleDrop}
					>
						<InputFileNameFC filename={this.filename} hasFile={this.hasFileSelected} />
						<InputFC {...this.getInputProps()} />
						{/* The transparent file input covers the button and is the only tab stop; it opens the file dialog on click, Enter and Space. */}
						<ButtonFC
							{...this.browseButton.getFcProps(
								{ _label: this.translateDataBrowseText, _variant: 'primary', _disabled: disabled, _tabIndex: -1 },
								{ class: BEM_CLASS_INPUT_CONTAINER__BUTTON, 'aria-hidden': 'true' },
							)}
						/>
					</InputContainerFC>
				</FormFieldFC>
			</Host>
		);
	}
}
