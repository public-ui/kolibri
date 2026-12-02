import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Listen, Method, Prop, State, Watch } from '@stencil/core';

import { translate } from '../../i18n';
import { ButtonFC } from '../../internal/functional-components/button/component';
import { createButtonItem } from '../../internal/functional-components/button/item';
import { getInputAdornments } from '../../internal/functional-components/form-field/adornments';
import { FormFieldFC } from '../../internal/functional-components/form-field/component';
import { CustomSuggestionsOptionFC } from '../../internal/functional-components/form-field/custom-suggestions';
import { InputContainerFC } from '../../internal/functional-components/form-field/input-container';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import { BaseListboxWebComponent } from '../../internal/functional-components/listbox/base-web-component';
import { ListboxGroupFC } from '../../internal/functional-components/listbox/group';
import type { SingleSelectApi } from '../../internal/functional-components/single-select/api';
import { singleSelectPropsConfig } from '../../internal/functional-components/single-select/api';
import {
	BEM_CLASS_SINGLE_SELECT__DELETE,
	SingleSelectNoResultsFC,
	SingleSelectNoResultsStatusFC,
	SingleSelectToggleFC,
} from '../../internal/functional-components/single-select/component';
import {
	accessKeyProp,
	hasClearButtonProp,
	horizontalIconsProp,
	placeholderProp,
	requiredProp,
	rowsProp,
	shortKeyProp,
	singleSelectOptionsProp,
	variantProp,
} from '../../internal/props';
import type {
	AccessKeyPropType,
	AriaDetailsPropType,
	DisabledPropType,
	FocusableElement,
	FormFieldLabelInfoPopoverProps,
	HasClearButtonPropType,
	HideLabelPropType,
	HideMsgPropType,
	HintPropType,
	IconsHorizontalPropType,
	InputTypeOnDefault,
	KolFocusOptions,
	LabelWithExpertSlotPropType,
	MsgPropType,
	NamePropType,
	Option,
	OptionsPropType,
	PlaceholderPropType,
	RequiredPropType,
	RowsPropType,
	ShortKeyPropType,
	StencilUnknown,
	Stringified,
	SyncValueBySelectorPropType,
	TooltipAlignPropType,
	TouchedPropType,
	VariantClassNamePropType,
} from '../../schema';
import type { EventDetail } from '../../schema/interfaces/EventDetail';
import { validateAccessAndShortKey } from '../../schema/validators/access-and-short-key';
import clsx from '../../utils/clsx';
import { createRelatedUniqueId, createUniqueId } from '../../utils/dev.utils';
import { containsDeepActiveElement, deepActiveElement } from '../../utils/element-focus';
import { createCtaRef, delegateFocus, focusNextTabbableAfter, focusPreviousTabbableBefore, preventFocus } from '../../utils/element-interaction';
import { createEventWithTarget, KolEvent } from '../../utils/events';

/**
 * The **SingleSelect** component creates a dropdown list from which exactly one predefined option can be selected.
 *
 * The field shows the selected option in a readonly trigger and filters the options in a separate
 * search field inside the listbox. The clear button removes the selection and empties the input
 * text: the field goes back to empty, which is always reachable this way. While the picker is
 * open, the typed text filters the options, and a text naming an option by its exact label
 * selects it right away; the selection reports `input`, the matching `change` follows when the
 * focus leaves the field. A form `reset` restores the value the field carried when it loaded.
 * Without a value the field starts empty.
 *
 * @slot - The label of the input field.
 */
@Component({
	tag: 'kol-single-select',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolSingleSelect extends BaseListboxWebComponent<SingleSelectApi> implements FocusableElement, WebComponentInterface<SingleSelectApi> {
	@Element()
	protected readonly host?: HTMLKolSingleSelectElement;

	@State()
	public id = createUniqueId('single-select');

	/** Whether the info popover of the label is open. */
	@State()
	public infoPopoverOpen = false;

	/** Whether the focus is inside the field. */
	@State()
	public inputHasFocus = false;

	@State()
	public isOpen = false;

	@State()
	public blockSuggestionMouseOver = false;

	/** The options matching the text of the search field. */
	@State()
	public filteredOptions: Option<StencilUnknown>[] = [];

	/** The label of the selected option, shown by the readonly trigger. */
	@State()
	public inputValue = '';

	/** The filter text of the search field inside the listbox. */
	@State()
	public filterQuery = '';

	private readonly clearButton = createButtonItem(() => this.host);

	private readonly searchClearButton = createButtonItem(() => this.host);

	/** The search input of the open listbox. */
	private searchInput?: HTMLInputElement;

	/** Focuses the search input once the opened picker is rendered. */
	private pendingSearchFocus = false;
	/** Set by the search field key handler; the host route skips the event it has already handled. */
	private searchKeyOwned = false;

	/** Whether the value changed since the last `change`; the change is reported when the focus leaves the field. */
	private pendingChange = false;

	/** The value the field carried when it loaded; a form `reset` restores it. */
	private initialValue: StencilUnknown = null;

	protected readonly ctaRef = createCtaRef<HTMLElement>();

	private readonly translateDeleteSelection = translate('kol-delete-selection');

	private readonly translateClearSearch = translate('kol-clear-search');

	private readonly translateFilter = translate('kol-filter');

	private readonly translateNoResultsMessage = translate('kol-no-results-message');

	protected readonly propsConfig: PropsConfigShape = singleSelectPropsConfig;

	public constructor() {
		super();
		this.initFormAssociation('single-select', this._name);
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
	 * Shows the clear button if enabled.
	 */
	@Prop()
	public _hasClearButton?: HasClearButtonPropType = true;

	@Watch('_hasClearButton')
	public watchHasClearButton(value?: HasClearButtonPropType): void {
		this.applyProp(hasClearButtonProp, value);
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
	 * Defines the icon classnames (e.g. `icons="fa-solid fa-user"`).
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
	 * Options the user can choose from.
	 */
	@Prop()
	public _options!: OptionsPropType;

	/**
	 * Shows all options again; an open listbox keeps the filter of the input, a closed one shows the
	 * label of the value. A value that is no longer among the options falls back to the first enabled
	 * option, an empty value stays empty — the selection is always one of the current options.
	 */
	@Watch('_options')
	public watchOptions(value?: OptionsPropType): void {
		this.applyOptions(value);
		this.filteredOptions = [...(this.getRenderProp('options') ?? [])];
		const options = this.getRenderProp('options') ?? [];
		if (this._value !== null && this._value !== undefined && !options.some((option) => option.value === this._value)) {
			const firstEnabledOption = options.find((option) => option.disabled !== true);
			this._value = firstEnabledOption ? firstEnabledOption.value : null;
			this.formAssociation.setFormAssociatedValue(this._value);
		}
		this.updateInputValue(this._value);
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
	 * Makes the input element required.
	 */
	@Prop()
	public _required?: RequiredPropType = false;

	@Watch('_required')
	public watchRequired(value?: RequiredPropType): void {
		this.applyProp(requiredProp, value);
	}

	/**
	 * Maximum number of visible rows of the element.
	 */
	@Prop()
	public _rows?: RowsPropType = undefined;

	@Watch('_rows')
	public watchRows(value?: RowsPropType): void {
		this.applyProp(rowsProp, value);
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
	public _value: StencilUnknown = null;

	@Watch('_value')
	public watchValue(value: StencilUnknown): void {
		this.updateInputValue(value);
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

	public componentWillLoad(): void {
		this.optionRefs = [];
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
		this.watchName(this._name);
		this.watchOn(this._on);
		this.watchShortKey(this._shortKey);
		this.watchSyncValueBySelector(this._syncValueBySelector);
		this.watchTooltipAlign(this._tooltipAlign);
		this.watchTouched(this._touched);
		this.watchVariant(this._variant);
		this.applyOptions(this._options);
		this.watchHasClearButton(this._hasClearButton);
		this.watchPlaceholder(this._placeholder);
		this.watchRequired(this._required);
		this.watchRows(this._rows);

		this.filteredOptions = this.getRenderProp('options');
		this.watchValue(this._value);
		this.initialValue = this._value ?? null;
		this.host?.closest('form')?.addEventListener('reset', this.handleFormReset);
	}

	public componentDidRender(): void {
		this.syncFormField();
		this.clearButton.syncListeners();
		this.searchClearButton.syncListeners();
		if (this.isOpen && this.pendingSearchFocus) {
			this.searchInput = this.host?.shadowRoot?.querySelector('.kol-single-select__search-input') ?? undefined;
			this.searchInput?.focus();
			if (this.searchInput) {
				this.pendingSearchFocus = false;
			}
		}
	}

	public disconnectedCallback(): void {
		this.host?.closest('form')?.removeEventListener('reset', this.handleFormReset);
		this.clearButton.destroy();
		this.searchClearButton.destroy();
		this.destroyFormField();
	}

	/**
	 * The focus lives in the search field while the picker is open and on the trigger while it is
	 * closed. The listener ignores the `keydown` CustomEvents of the component's own `emit` chain —
	 * they share the native event name and would re-enter this handler endlessly. The search field
	 * binds its own navigation; the host listener serves only the trigger.
	 */
	@Listen('keydown')
	public handleHostKeyDown(event: Event): void {
		if (!(event instanceof KeyboardEvent)) {
			return;
		}
		this.handleKeyDown(event);
		if (this.searchKeyOwned) {
			this.searchKeyOwned = false;
			return;
		}
		// The trigger opens with its keys while the field holds the focus; the target of the event is
		// whatever element the focus sits on inside the field, so the routing checks the field, not it.
		// Without the owned check above the commit Enter would bubble here after the picker closed
		// and open it again. A focused button inside the field, e.g. the clear button, consumes its
		// own Enter and Space as the native click, so the trigger route leaves it alone.
		if (this.isOpen && event.key === 'Escape') {
			this.closePicker();
			return;
		}
		if (!this.isOpen && containsDeepActiveElement(this.host) && deepActiveElement()?.tagName !== 'BUTTON') {
			this.handleTriggerKeyDown(event);
		}
	}

	@Listen('mousemove')
	public handleMouseEvent(): void {
		this.blockSuggestionMouseOver = false;
	}

	/** Waits for the focus to settle, so a move between the elements of the field is no focus of the field. */
	@Listen('focusin')
	public handleFocusIn(event: FocusEvent): void {
		setTimeout(() => {
			if (containsDeepActiveElement(this.host) && !this.inputHasFocus) {
				this.handleFocus(event);
			}
		});
	}

	/**
	 * Waits for the focus to settle. On leaving, the trigger shows the label of the selected option
	 * again and the pending `change` is reported.
	 */
	@Listen('focusout')
	public handleFocusOut(event: FocusEvent): void {
		setTimeout(() => {
			if (this.inputHasFocus && !containsDeepActiveElement(this.host)) {
				this.reportPendingChange();
				this.handleBlur(event);
				this.isOpen = false;
				this.filterQuery = '';
				this.updateInputValue(this._value);
			}
		});
	}

	protected getOptionCount(): number {
		return Array.isArray(this.filteredOptions) ? this.filteredOptions.length : 0;
	}

	protected moveFocus(delta: number, searchStep = 1): void {
		if (!this.filteredOptions) {
			return;
		}
		this.moveFocusSkippingDisabled(delta, searchStep, (index) => Boolean(this.filteredOptions[index].disabled));
	}

	protected focusFirstOption(): void {
		this.moveFocus(this.focusedIndex * -1);
	}

	protected focusLastOption(): void {
		this.moveFocus(this.filteredOptions ? this.filteredOptions.length - 1 - this.focusedIndex : 0, -1);
	}

	/**
	 * The highlight follows the keyboard navigation while the focus stays in the search field: the
	 * active option carries the modifier class, the search field points at it through
	 * `aria-activedescendant` and it is scrolled into view.
	 */
	protected focusOption(index: number): void {
		const count = this.getOptionCount();
		if (count === 0 || index < 0 || index >= count) {
			return;
		}
		this.blockSuggestionMouseOver = true;
		this.optionRefs[this.focusedIndex]?.classList.remove('kol-custom-suggestions-option--active');
		this.focusedIndex = index;
		const activeOption = this.optionRefs[index];
		activeOption?.classList.add('kol-custom-suggestions-option--active');
		activeOption?.scrollIntoView({ block: 'nearest' });
		this.searchInput?.setAttribute('aria-activedescendant', this.getOptionId(index));
	}

	/** Commits the active option. */
	protected handleConfirmKey(event: KeyboardEvent): void {
		event.preventDefault();
		if (this.selectFocusedOption()) {
			this.closePicker();
		}
	}

	private openPicker(): void {
		if (this.getRenderProp('disabled') === true) {
			return;
		}
		// The focus flag precedes the state changes: a change triggers the render that consumes the
		// flag in componentDidRender, so it has to be set before the first render is scheduled.
		this.pendingSearchFocus = true;
		this.isOpen = true;
		this.filterQuery = '';
		this.focusedIndex = -1;
		this.blockSuggestionMouseOver = false;
		this.filteredOptions = [...(this.getRenderProp('options') ?? [])];
	}

	private closePicker(): void {
		this.isOpen = false;
		this.filterQuery = '';
		this.focusedIndex = -1;
		this.ctaRef.el?.focus();
	}

	private handleTriggerKeyDown(event: KeyboardEvent): void {
		switch (event.key) {
			case 'Delete':
				event.preventDefault();
				this.clearSelection();
				break;
			case 'Enter':
			case ' ':
			case 'NumpadEnter':
			case 'ArrowDown':
			case 'ArrowUp':
				event.preventDefault();
				this.openPicker();
				break;
		}
	}

	private readonly handleSearchKeyDown = (event: KeyboardEvent): void => {
		this.searchKeyOwned = true;
		switch (event.key) {
			case 'ArrowDown':
				event.preventDefault();
				this.moveFocus(1);
				break;
			case 'ArrowUp':
				event.preventDefault();
				this.moveFocus(-1);
				break;
			case 'Home':
				event.preventDefault();
				this.focusFirstOption();
				break;
			case 'End':
				event.preventDefault();
				this.focusLastOption();
				break;
			case 'PageDown':
				event.preventDefault();
				this.moveFocus(10);
				break;
			case 'PageUp':
				event.preventDefault();
				this.moveFocus(-10, -1);
				break;
			case 'Enter':
			case 'NumpadEnter':
				event.preventDefault();
				this.handleConfirmKey(event);
				break;
			case 'Delete':
				// With filter text the key deletes characters; without it removes the selection.
				if (!this.filterQuery) {
					event.preventDefault();
					this.clearSelection();
				}
				break;
			case 'Escape':
				event.preventDefault();
				this.closePicker();
				break;
			case 'Tab':
				// The default tab action would move the focus on from the element the helper focused.
				event.preventDefault();
				if (event.shiftKey) {
					focusPreviousTabbableBefore(this.host as HTMLElement);
				} else {
					this.isOpen = false;
					this.filterQuery = '';
					this.focusedIndex = -1;
					focusNextTabbableAfter(this.host as HTMLElement);
				}
				break;
		}
	};

	/** A disabled option is not selected; the keyboard and the mouse refuse it alike. */
	private selectFocusedOption(): boolean {
		if (Array.isArray(this.filteredOptions) && this.filteredOptions.length > 0 && this.focusedIndex >= 0) {
			const option = this.filteredOptions[this.focusedIndex];
			if (option?.disabled) {
				return false;
			}
			this.selectOption(option);
			return true;
		}
		return false;
	}

	private setFilteredOptionsByQuery(query: string | undefined): void {
		if (query === undefined) {
			return;
		}
		const options = this.getRenderProp('options');

		if (query.trim() === '') {
			this.filteredOptions = [...options];
		} else if (Array.isArray(options) && options.length > 0 && query.length > 0) {
			this.filteredOptions = options.filter((option) => (option.label as string)?.toLowerCase()?.includes(query.toLowerCase()));
		}
	}

	/** Shows the label of the option with the value, or an empty trigger without one. */
	private updateInputValue(value?: StencilUnknown): void {
		const matchedOption = this.getRenderProp('options')?.find((option) => option.value === value);
		this.inputValue = matchedOption ? String(matchedOption.label) : '';
	}

	/** Selecting the selected option again only restores its label, without events. */
	private selectOption(option: Option<StencilUnknown>): void {
		if (option.value === this._value) {
			this.inputValue = option.label as string;
			return;
		}

		this._value = option.value;
		this.inputValue = option.label as string;

		const detail = { name: this.getRenderProp('name') ?? '', value: option.value };
		this.handleInput(createEventWithTarget<EventDetail>(KolEvent.input, detail, this.ctaRef.el), option.value);
		this.formAssociation.setFormAssociatedValue(this._value);
		this.pendingChange = true;
	}

	/**
	 * Reports the pending `change` when the focus leaves the field: the selection reports `input`
	 * immediately, the `change` follows on leave — like the native input reports a change on commit.
	 */
	private reportPendingChange(): void {
		if (!this.pendingChange) {
			return;
		}
		this.pendingChange = false;
		const detail = { name: this.getRenderProp('name') ?? '', value: this._value };
		this.handleChange(createEventWithTarget<EventDetail>(KolEvent.change, detail, this.ctaRef.el), this._value);
	}

	/**
	 * Removes the selection and lists all options again: the picker stays open with the search field
	 * focused, so a new selection is one step away. The removal reports `input` with `null` right
	 * away; the matching `change` follows when the focus leaves the field.
	 *
	 * The focus flag precedes the state changes: a change triggers the render that consumes the flag
	 * in componentDidRender, so it has to be set before the first render is scheduled.
	 */
	private clearSelection(): void {
		if (this.getRenderProp('disabled') === true) {
			return;
		}

		if (this._value !== null && this._value !== undefined) {
			this._value = null;
			this.formAssociation.setFormAssociatedValue(null);
			const detail = { name: this.getRenderProp('name'), value: null };
			this.handleInput(createEventWithTarget<EventDetail>(KolEvent.input, detail, this.ctaRef.el), null);
			this.pendingChange = true;
		}
		this.pendingSearchFocus = true;
		this.isOpen = true;
		this.focusedIndex = -1;
		this.filterQuery = '';
		this.inputValue = '';
		this.filteredOptions = [...(this.getRenderProp('options') ?? [])];
	}

	private togglePicker = (): void => {
		if (this.isOpen) {
			this.closePicker();
		} else {
			this.openPicker();
		}
	};

	private handleTriggerClick = (event: MouseEvent): void => {
		// The opening render focuses the search field; a trigger focus here would undo it. With the
		// picker open the search field keeps the focus as well.
		this.openPicker();
		this.handleClick(event);
	};

	/** The input reports the blur; `focusout` on the host decides whether the focus left the field. */
	private readonly handleInputBlur = (event: FocusEvent): void => {
		this.handleFocusLeave(event);
	};

	/**
	 * A form `reset` restores the value the field carried when it loaded. Like a native control, it
	 * does so silently: no `input`, no `change`, no pending change.
	 */
	private readonly handleFormReset = (): void => {
		this.pendingChange = false;
		this.focusedIndex = -1;
		this.isOpen = false;
		this.filterQuery = '';
		this._value = this.initialValue;
		this.updateInputValue(this._value);
		this.filteredOptions = [...(this.getRenderProp('options') ?? [])];
		this.formAssociation.setFormAssociatedValue(this._value);
	};

	/** The search field of the open picker: typing filters, exact labels commit, keys navigate. */
	private readonly handleSearchInput = (event: Event): void => {
		const value = (event.target as HTMLInputElement).value;
		this.filterQuery = value;
		this.setFilteredOptionsByQuery(value);
		this.focusedIndex = -1;
		const typedOption = this.getRenderProp('options')?.find((option) => (option.label as string)?.toLowerCase() === value?.toLowerCase());
		if (typedOption && typedOption.value !== this._value) {
			this.selectOption(typedOption);
		}
	};

	private readonly handleSearchClearButtonClick = (): void => {
		this.filterQuery = '';
		this.filteredOptions = [...(this.getRenderProp('options') ?? [])];
		this.searchInput?.focus();
	};

	private readonly handleClearButtonClick = (): void => {
		this.clearSelection();
	};

	/**
	 * The trigger is not an input: a readonly input would still show the text cursor. It carries the
	 * combobox role with the picker relations, and the theme classes keep the input look.
	 */
	private getTriggerAttributes(): Record<string, unknown> {
		const { ariaDescribedBy, hasError } = this.getAria();
		const id = this.id;
		const disabled = this.getRenderProp('disabled') === true;
		const accessKey = this.getRenderProp('accessKey') || undefined;
		const shortKey = this.getRenderProp('shortKey') || undefined;
		const hideLabel = this.getRenderProp('hideLabel');
		const label = this.getRenderProp('label');
		// The value span joins the described-by relation: a div combobox announces its label only,
		// and assistive technology reads the selected text like an input value otherwise not at all.
		const valueId = createRelatedUniqueId(this.id, 'value');
		const describedBy = this.inputValue ? [valueId, ...ariaDescribedBy] : ariaDescribedBy;

		return {
			id,
			class: 'kol-input kol-single-select__input',
			role: 'combobox',
			tabindex: disabled ? -1 : 0,
			...(accessKey ? { 'aria-keyshortcuts': accessKey } : {}),
			'aria-controls': createRelatedUniqueId(id, 'listbox'),
			'aria-describedby': describedBy.length > 0 ? describedBy.join(' ') : undefined,
			'aria-disabled': disabled ? 'true' : undefined,
			'aria-expanded': this.isOpen ? 'true' : 'false',
			'aria-haspopup': 'listbox',
			'aria-invalid': hasError ? 'true' : undefined,
			'aria-keyshortcuts': shortKey,
			'aria-label': hideLabel && typeof label === 'string' ? label : undefined,
			'aria-labelledby': createRelatedUniqueId(id, 'label'),
			onBlur: this.handleInputBlur,
			onClick: this.handleTriggerClick,
			onFocus: this.handleFocus,
			onMouseDown: preventFocus,
		};
	}

	private renderTrigger(): JSX.Element {
		const placeholder = this.getRenderProp('placeholder');
		return (
			<div {...this.getTriggerAttributes()} ref={this.ctaRef}>
				{this.inputValue ? (
					<span class="kol-single-select__value" id={createRelatedUniqueId(this.id, 'value')}>
						{this.inputValue}
					</span>
				) : placeholder ? (
					<span class="kol-single-select__placeholder">{placeholder}</span>
				) : null}
			</div>
		);
	}

	private hasNoResults(): boolean {
		return !Array.isArray(this.filteredOptions) || this.filteredOptions.length === 0;
	}

	private renderOptions(): JSX.Element | JSX.Element[] {
		if (this.hasNoResults()) {
			return [];
		}

		return this.filteredOptions.map((option, index) => (
			<CustomSuggestionsOptionFC
				id={this.getOptionId(index)}
				index={index}
				option={option.label}
				searchTerm={this.filterQuery}
				ref={(el) => {
					if (el) this.optionRefs[index] = el;
				}}
				selected={this._value === option.value}
				active={index === this.focusedIndex}
				disabled={option.disabled ? true : false}
				onClick={(event: Event) => {
					if (option.disabled) {
						return;
					}
					event.preventDefault();
					this.selectOption(option);
					this.closePicker();
				}}
				onMouseOver={() => {
					if (!this.blockSuggestionMouseOver && !option.disabled) {
						this.focusOption(index);
					}
				}}
			/>
		));
	}

	private applyOptions(value?: OptionsPropType): void {
		this.applyProp(singleSelectOptionsProp, value);
	}

	public render(): JSX.Element {
		const isDisabled = this.getRenderProp('disabled') === true;
		const showNoResults = this.isOpen && !isDisabled && this.hasNoResults();
		const { startAdornment, endAdornment } = getInputAdornments({ icons: this.getRenderProp('icons') });
		const listboxId = createRelatedUniqueId(this.id, 'listbox');
		const searchInputId = createRelatedUniqueId(this.id, 'search');

		return (
			<Host>
				<FormFieldFC
					{...this.getFormFieldProps({
						class: clsx('kol-single-select', { 'kol-single-select--open': this.isOpen }),
						accessKey: this.getRenderProp('accessKey') || undefined,
						shortKey: this.getRenderProp('shortKey') || undefined,
						required: this.getRenderProp('required'),
						variant: this.getRenderProp('variant'),
					})}
				>
					<InputContainerFC
						disabled={isDisabled}
						msg={this.getRenderProp('msg')}
						touched={this.getRenderProp('touched')}
						startAdornment={startAdornment}
						endAdornment={endAdornment}
					>
						<ListboxGroupFC block="kol-single-select">
							{this.renderTrigger()}
							{/* The delete button would be next to the search row of the open picker; the selection is removable with the delete key there. */}
							{this.inputValue && this.getRenderProp('hasClearButton') && !this.isOpen && (
								<ButtonFC
									{...this.clearButton.getFcProps(
										{
											_icons: 'kolicon-cross',
											_label: this.translateDeleteSelection,
											_hideLabel: true,
											_variant: 'ghost',
											_disabled: isDisabled,
											_on: {
												onClick: this.handleClearButtonClick,
												// The click keeps the focus on the trigger: the button disappears while the trigger
												// holds the focus, and a focus move to the removed button breaks the patch.
												onMouseDown: preventFocus,
											},
										},
										{ class: BEM_CLASS_SINGLE_SELECT__DELETE, hidden: isDisabled },
									)}
								/>
							)}
							<SingleSelectToggleFC disabled={isDisabled} handleClick={this.togglePicker} />
						</ListboxGroupFC>
						<div class={clsx('kol-single-select__picker', { 'kol-single-select__picker--open': this.isOpen })} hidden={!this.isOpen || isDisabled}>
							<div class="kol-single-select__search">
								<label class="kol-single-select__search-label" htmlFor={searchInputId}>
									{this.translateFilter}
								</label>
								<input
									class="kol-single-select__search-input"
									id={searchInputId}
									type="text"
									value={this.filterQuery}
									aria-controls={listboxId}
									aria-activedescendant={this.getActiveDescendant()}
									autocapitalize="off"
									autocorrect="off"
									autocomplete="off"
									ref={(el) => {
										this.searchInput = el as HTMLInputElement;
									}}
									onFocus={this.handleFocus}
									onBlur={this.handleInputBlur}
									onInput={this.handleSearchInput}
									onKeyDown={this.handleSearchKeyDown}
								/>
								{this.filterQuery && this.getRenderProp('hasClearButton') && (
									<ButtonFC
										{...this.searchClearButton.getFcProps(
											{
												_icons: 'kolicon-cross',
												_label: this.translateClearSearch,
												_hideLabel: true,
												_variant: 'ghost',
												_disabled: isDisabled,
												_on: {
													onClick: this.handleSearchClearButtonClick,
													onMouseDown: preventFocus,
												},
											},
											{ class: 'kol-single-select__search-clear' },
										)}
									/>
								)}
							</div>
							<ul
								class={clsx('kol-custom-suggestions-options-group', {
									'kol-custom-suggestions-options-group--open': this.isOpen,
									'kol-custom-suggestions-options-group--cursor-hidden': this.blockSuggestionMouseOver,
								})}
								id={listboxId}
								role="listbox"
								aria-labelledby={createRelatedUniqueId(this.id, 'label')}
								style={{ '--visible-options': `${this.getRenderProp('rows') ?? 5}` }}
							>
								{this.renderOptions()}
							</ul>
							{showNoResults && <SingleSelectNoResultsFC message={this.translateNoResultsMessage} />}
							<SingleSelectNoResultsStatusFC message={showNoResults ? this.translateNoResultsMessage : ''} />
						</div>
					</InputContainerFC>
				</FormFieldFC>
			</Host>
		);
	}
}
