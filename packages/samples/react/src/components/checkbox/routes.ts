import type { Routes } from '../../shares/types';
import { CheckboxAriaControlsExpanded } from './aria-controls-expanded';
import { CheckboxBasic } from './basic';
import { CheckboxButton } from './button';
import { CheckboxFocusEvents } from './focus-events';
import { CheckboxOnInputOnChange } from './get-value';
import { CheckboxSwitch } from './switch';

export const CHECKBOX_ROUTES: Routes = {
	checkbox: {
		basic: CheckboxBasic,
		'get-value': CheckboxOnInputOnChange,
		'focus-events': CheckboxFocusEvents,
		switch: CheckboxSwitch,
		button: CheckboxButton,
		'aria-controls-expanded': CheckboxAriaControlsExpanded,
	},
};
