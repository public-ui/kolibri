import { RenamePropertyNameTask } from '../common/RenamePropertyNameTask';
import { UpdatePropertyValueTask } from '../common/UpdatePropertyValueTask';

export const InputCheckboxRenamePropertyTypeToVariant = RenamePropertyNameTask.getInstance('kol-input-checkbox', '_type', '_variant', '^1');
export const InputCheckboxRenamePropertyIconToIcons = RenamePropertyNameTask.getInstance('kol-input-checkbox', '_icon', '_icons', '^1');

export const InputCheckboxUpdatePropertyValue_Variant_Checkbox = UpdatePropertyValueTask.getInstance(
	'kol-input-checkbox',
	'_variant',
	'checkbox',
	'default',
	'^1',
	[InputCheckboxRenamePropertyTypeToVariant],
);
