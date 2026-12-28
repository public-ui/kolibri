import type { PublicApiContract } from './contract';
import { describePublicApiContract } from './contract';

/**
 * Pinned public API of `kol-input-checkbox` (24 props, 4 methods) (G0 of `docs/FORM_FIELD_SKELETON_MIGRATION_PLAN.md`).
 */
const KOL_INPUT_CHECKBOX_PUBLIC_API: PublicApiContract = {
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
	_ariaControls: {
		kind: 'prop',
		type: 'AriaControlsPropType',
		required: false,
		doc: 'References the element the checkbox controls (e.g. a region revealed by activating the checkbox) as an ID or ID list. The reference is pushed to the native input as `ariaControlsElements` — IDREF attributes cannot cross the shadow boundary. Pair with `_ariaExpanded` to announce whether the controlled region is currently shown.',
	},
	_ariaDetails: {
		kind: 'prop',
		type: 'AriaDetailsPropType',
		required: false,
		doc: 'References an external element by ID that provides accessible details for this input. Behavior and screen reader support: see `AriaDetailsPropType` and KNOWN_ISSUES.md.',
	},
	_ariaExpanded: {
		kind: 'prop',
		type: 'AriaExpandedPropType',
		required: false,
		doc: 'Indicates whether the region referenced by `_ariaControls` is currently expanded. The state belongs on the disclosing element — here the checkbox — not on the target region, which communicates its own visibility. Kept unset by default so that a checkbox that does not disclose anything does not announce a collapsed state.',
	},
	_checked: {
		kind: 'prop',
		type: 'CheckedPropType',
		required: false,
		doc: 'Defines whether the checkbox is checked or not. Can be read and written.',
		default: 'false',
	},
	_disabled: {
		kind: 'prop',
		type: 'DisabledPropType',
		required: false,
		doc: 'Makes the element not focusable and ignore all events.',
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
		type: 'Stringified<InputCheckboxIconsProp>',
		required: false,
		doc: 'Defines the icon classnames.',
	},
	_indeterminate: {
		kind: 'prop',
		type: 'IndeterminatePropType',
		required: false,
		doc: 'Puts the checkbox in the indeterminate state, does not change the value of _checked.',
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
	_labelAlign: {
		kind: 'prop',
		type: 'LabelAlignPropType',
		required: false,
		doc: 'Defines which alignment should be used for presentation.',
		default: "'right'",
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
	_required: {
		kind: 'prop',
		type: 'RequiredPropType',
		required: false,
		doc: 'Makes the input element required.',
		default: 'false',
	},
	_shortKey: {
		kind: 'prop',
		type: 'ShortKeyPropType',
		required: false,
		doc: 'Adds a visual shortcut hint after the label and instructs the screen reader to read the shortcut aloud.',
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
		type: 'StencilUnknown',
		required: false,
		doc: 'Defines the value of the element.',
		default: 'true',
	},
	_variant: {
		kind: 'prop',
		type: 'InputCheckboxVariantPropType',
		required: false,
		doc: 'Defines which variant should be used for presentation. @deprecated The variants are dedicated components now: use kol-input-switch for `switch` and kol-input-toggle-button for `button`.',
		default: "'default'",
	},
};

describePublicApiContract({
	tag: 'kol-input-checkbox',
	component: 'input-checkbox',
	pinnedApi: KOL_INPUT_CHECKBOX_PUBLIC_API,
});
