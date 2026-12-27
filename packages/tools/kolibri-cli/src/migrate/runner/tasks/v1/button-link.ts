import { MoveAriaLabelToLabelTask } from '../common/MoveAriaLabelToLabelTask';
import { RemovePropertyNameTask } from '../common/RemovePropertyNameTask';
import { RenamePropertyNameTask } from '../common/RenamePropertyNameTask';

export const ButtonLinkRemovePropertyAriaCurrent = RemovePropertyNameTask.getInstance('kol-button-link', '_aria-current', '^1');
export const ButtonLinkMovePropertyAriaLabelToLabel = MoveAriaLabelToLabelTask.getInstance('kol-button-link', '^1');
export const ButtonLinkRemovePropertyAriaLabel = RemovePropertyNameTask.getInstance('kol-button-link', '_aria-label', '^1', [
	ButtonLinkMovePropertyAriaLabelToLabel,
]);
export const ButtonLinkRenamePropertyIconOnlyToHideLabel = RenamePropertyNameTask.getInstance('kol-button-link', '_icon-only', '_hide-label', '^1');
export const ButtonLinkRenamePropertyIconToIcons = RenamePropertyNameTask.getInstance('kol-button-link', '_icon', '_icons', '^1');
