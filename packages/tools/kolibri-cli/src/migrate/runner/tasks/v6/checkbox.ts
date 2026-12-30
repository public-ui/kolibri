import { RenameTagNameTask } from '../common/RenameTagNameTask';

import { RenameCheckboxVariantToTagNameTask } from './checkbox-variant';

/**
 * Renames the remaining `kol-input-checkbox` tags to `kol-checkbox`, after the switch and button
 * variants have been moved to their dedicated tags: the variant task runs first, so this task only
 * sees the default checkboxes.
 */
export const RenameTagNameKolInputCheckboxToKolCheckbox = RenameTagNameTask.getInstance(
	'kol-input-checkbox',
	'kol-checkbox',
	'^5',
	[RenameCheckboxVariantToTagNameTask.getInstance('^5')],
	{ appliesSinceMajor: 6 },
);
