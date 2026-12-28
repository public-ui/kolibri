import { MoveAriaLabelToLabelTask } from '../common/MoveAriaLabelToLabelTask';
import { RemovePropertyNameTask } from '../common/RemovePropertyNameTask';

export const SplitButtonMovePropertyAriaLabelToLabel = MoveAriaLabelToLabelTask.getInstance('kol-split-button', '^1');
export const SplitButtonRemovePropertyAriaLabel = RemovePropertyNameTask.getInstance('kol-split-button', '_aria-label', '^1', [
	SplitButtonMovePropertyAriaLabelToLabel,
]);
export const SplitButtonRemovePropertyAccessKey = RemovePropertyNameTask.getInstance('kol-split-button', '_access-key', '^1', [], { obsoleteSinceMajor: 3 });
export const SplitButtonRemovePropertyShowDropdown = RemovePropertyNameTask.getInstance('kol-split-button', '_show-dropdown', '^1');
export const SplitButtonRenamePropertyShow = RemovePropertyNameTask.getInstance('kol-split-button', '_show', '^1');
