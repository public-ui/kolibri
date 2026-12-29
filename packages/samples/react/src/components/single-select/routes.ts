import type { Routes } from '../../shares/types';
import { SingleSelectBasic } from './basic';
import { SingleSelectOnInputOnChange } from './get-value';
import { SingleSelectLazyLoaded } from './lazy-loaded';
import { SingleSelectLongValue } from './long-value';
import { SingleSelectOpenListbox } from './open-listbox';
import { SingleSelectOptionValues } from './option-values';

export const SINGLE_SELECT_ROUTES: Routes = {
	'single-select': {
		basic: SingleSelectBasic,
		'get-value': SingleSelectOnInputOnChange,
		'lazy-loaded': SingleSelectLazyLoaded,
		'long-value': SingleSelectLongValue,
		'open-listbox': SingleSelectOpenListbox,
		'option-values': SingleSelectOptionValues,
	},
};
