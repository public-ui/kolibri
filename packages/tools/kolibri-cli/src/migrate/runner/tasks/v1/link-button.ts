import { MoveAriaLabelToLabelTask } from '../common/MoveAriaLabelToLabelTask';
import { RemovePropertyNameTask } from '../common/RemovePropertyNameTask';
import { RenamePropertyNameTask } from '../common/RenamePropertyNameTask';

export const LinkButtonRemovePropertyAriaControls = RemovePropertyNameTask.getInstance('kol-link-button', '_aria-controls', '^1', [], {
	obsoleteSinceMajor: 3,
});
export const LinkButtonRenamePropertyAriaCurrentToListenAriaCurrent = RenamePropertyNameTask.getInstance(
	'kol-link-button',
	'_aria-current',
	'_listen-aria-current',
	'^1',
);
export const LinkButtonRemovePropertyAriaExpanded = RemovePropertyNameTask.getInstance('kol-link-button', '_aria-expanded', '^1');
export const LinkButtonMovePropertyAriaLabelToLabel = MoveAriaLabelToLabelTask.getInstance('kol-link-button', '^1');
export const LinkButtonRemovePropertyAriaLabel = RemovePropertyNameTask.getInstance('kol-link-button', '_aria-label', '^1', [
	LinkButtonMovePropertyAriaLabelToLabel,
]);
export const LinkButtonRemovePropertyAriaSelected = RemovePropertyNameTask.getInstance('kol-link-button', '_aria-selected', '^1');
export const LinkButtonRenamePropertyIconToIcons = RenamePropertyNameTask.getInstance('kol-link-button', '_icon', '_icons', '^1');
export const LinkButtonRenamePropertyIconOnlyToHideLabel = RenamePropertyNameTask.getInstance('kol-link-button', '_icon-only', '_hide-label', '^1');
