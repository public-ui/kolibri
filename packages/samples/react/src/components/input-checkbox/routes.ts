import type { Routes } from '../../shares/types';
import { InputCheckboxAriaControlsExpanded } from './aria-controls-expanded';
import { InputCheckboxBasic } from './basic';
import { InputCheckboxButton } from './button';
import { InputCheckboxFocusEvents } from './focus-events';
import { InputCheckboxOnInputOnChange } from './get-value';
import { InputCheckboxSwitch } from './switch';
import { InputCheckboxSwitchTooltipMarkdown } from './switch-tooltip-markdown';

export const INPUT_CHECKBOX_ROUTES: Routes = {
	'input-checkbox': {
		basic: InputCheckboxBasic,
		'get-value': InputCheckboxOnInputOnChange,
		'focus-events': InputCheckboxFocusEvents,
		switch: InputCheckboxSwitch,
		'switch-tooltip-markdown': InputCheckboxSwitchTooltipMarkdown,
		button: InputCheckboxButton,
		'aria-controls-expanded': InputCheckboxAriaControlsExpanded,
	},
};
