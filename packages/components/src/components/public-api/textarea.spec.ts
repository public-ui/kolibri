import type { PublicApiContract } from './contract';
import { describePublicApiContract } from './contract';

/**
 * Pinned public API of `kol-textarea` (28 props, 4 methods) (G0 of `docs/FORM_FIELD_SKELETON_MIGRATION_PLAN.md`).
 */
const KOL_TEXTAREA_PUBLIC_API: PublicApiContract = {
	click: {
		kind: 'method',
		type: '',
		required: false,
		doc: 'Clicks the primary interactive element inside this component.',
	},
	focus: {
		kind: 'method',
		type: '',
		required: false,
		doc: 'Sets focus on the internal element.',
	},
	getValidity: {
		kind: 'method',
		type: '',
		required: false,
		doc: 'Returns a plain snapshot of the validity state of the native control. The snapshot does not update itself; it is `undefined` before the native control is rendered.',
	},
	getValue: {
		kind: 'method',
		type: '',
		required: false,
		doc: 'Returns the current value.',
	},
	_accessKey: {
		kind: 'prop',
		type: 'AccessKeyPropType',
		required: false,
		doc: "Defines the key combination that can be used to trigger or focus the component's interactive element.",
	},
	_adjustHeight: {
		kind: 'prop',
		type: 'AdjustHeightPropType',
		required: false,
		doc: 'Adjusts the height of the element to its content. The native resize grip is mouse-only, so keyboard users cannot resize the textarea with it — this option grows the textarea with the input instead. @TODO: change back to AdjustHeightPropType after stencil #4663 has been resolved',
		default: 'false',
	},
	_ariaDetails: {
		kind: 'prop',
		type: 'AriaDetailsPropType',
		required: false,
		doc: 'References an external element by ID that provides accessible details for this textarea. Behavior and screen reader support: see `AriaDetailsPropType` and KNOWN_ISSUES.md.',
	},
	_disabled: {
		kind: 'prop',
		type: 'DisabledPropType',
		required: false,
		doc: 'Makes the element not focusable and ignore all events. A disabled field is skipped when tabbing through the form, so screen readers do not announce it while tabbing — use `_readOnly` instead when its content must stay readable for everyone.',
		default: 'false',
	},
	_hasCounter: {
		kind: 'prop',
		type: 'HasCounterPropType',
		required: false,
		doc: 'Shows a character counter for the input element.',
		default: 'false',
	},
	_hideLabel: {
		kind: 'prop',
		type: 'HideLabelPropType',
		required: false,
		doc: 'Hides the caption by default and displays the caption text with a tooltip when the interactive element is focused or the mouse is over it.',
		default: 'false',
	},
	_hideMsg: {
		kind: 'prop',
		type: 'HideMsgPropType',
		required: false,
		doc: "Hides the error message but leaves it in the DOM for the input's aria-describedby.",
		default: 'false',
	},
	_hint: {
		kind: 'prop',
		type: 'HintPropType',
		required: false,
		doc: 'Defines the hint text.',
		default: "''",
	},
	_icons: {
		kind: 'prop',
		type: 'IconsHorizontalPropType',
		required: false,
		doc: 'Defines the icon classnames.',
	},
	_infoPopover: {
		kind: 'prop',
		type: 'FormFieldLabelInfoPopoverProps',
		required: false,
		doc: 'Defines the informational popover after the label.',
	},
	_label: {
		kind: 'prop',
		type: 'LabelWithExpertSlotPropType',
		required: true,
		doc: "Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.). Set to `''` to enable the expert slot.",
	},
	_maxLength: {
		kind: 'prop',
		type: 'MaxLengthPropType',
		required: false,
		doc: 'Defines the maximum number of input characters.',
	},
	_maxLengthBehavior: {
		kind: 'prop',
		type: 'MaxLengthBehaviorPropType',
		required: false,
		doc: "Defines the behavior when maxLength is set. 'hard' sets the maxlength attribute, 'soft' shows a character counter without preventing input.",
		default: "'hard'",
	},
	_msg: {
		kind: 'prop',
		type: 'Stringified<MsgPropType>',
		required: false,
		doc: 'Defines the properties for a message rendered as Alert component.',
	},
	_name: {
		kind: 'prop',
		type: 'NamePropType',
		required: false,
		doc: 'Defines the technical name of an input field.',
	},
	_on: {
		kind: 'prop',
		type: 'InputTypeOnDefault',
		required: false,
		doc: 'Defines the callback functions for input events.',
	},
	_placeholder: {
		kind: 'prop',
		type: 'PlaceholderPropType',
		required: false,
		doc: "Defines the placeholder for input field. To be shown when there's no value.",
	},
	_readOnly: {
		kind: 'prop',
		type: 'ReadOnlyPropType',
		required: false,
		doc: 'Makes the input element read only.',
		default: 'false',
	},
	_required: {
		kind: 'prop',
		type: 'RequiredPropType',
		required: false,
		doc: 'Makes the input element required.',
		default: 'false',
	},
	_resize: {
		kind: 'prop',
		type: 'TextareaResizePropType',
		required: false,
		doc: 'Defines whether and in which direction the size of the input can be changed by the user. (https://developer.mozilla.org/de/docs/Web/CSS/resize) In version 3 (v3), horizontal resizing is abolished. The corresponding property is then reduced to the properties `vertical` (default) and `none`.',
		default: "'vertical'",
	},
	_rows: {
		kind: 'prop',
		type: 'RowsPropType',
		required: false,
		doc: 'Maximum number of visible rows of the element.',
	},
	_shortKey: {
		kind: 'prop',
		type: 'ShortKeyPropType',
		required: false,
		doc: 'Adds a visual shortcut hint after the label and instructs the screen reader to read the shortcut aloud.',
	},
	_spellCheck: {
		kind: 'prop',
		type: 'SpellCheckPropType',
		required: false,
		doc: 'Defines whether the browser should check the spelling and grammar.',
	},
	_syncValueBySelector: {
		kind: 'prop',
		type: 'SyncValueBySelectorPropType',
		required: false,
		doc: 'Selector for synchronizing the value with another input element. @internal',
	},
	_tooltipAlign: {
		kind: 'prop',
		type: 'TooltipAlignPropType',
		required: false,
		doc: 'Defines where to show the Tooltip preferably: top, right, bottom or left.',
		default: "'top'",
	},
	_touched: {
		kind: 'prop',
		type: 'TouchedPropType',
		required: false,
		doc: 'Shows if the input was touched by a user.',
		default: 'false',
	},
	_value: {
		kind: 'prop',
		type: 'StringValuePropType',
		required: false,
		doc: 'Defines the value of the element.',
	},
	_variant: {
		kind: 'prop',
		type: 'VariantClassNamePropType',
		required: false,
		doc: 'Defines which variant should be used for presentation.',
	},
};

describePublicApiContract({ tag: 'kol-textarea', component: 'textarea', pinnedApi: KOL_TEXTAREA_PUBLIC_API });
