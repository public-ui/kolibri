import { RemovePropertyNameTask } from '../common/RemovePropertyNameTask';

export const SplitButtonRemovePropertyAriaLabel = RemovePropertyNameTask.getInstance('kol-split-button', '_aria-label', '^1');
export const SplitButtonRemovePropertyAccessKey = RemovePropertyNameTask.getInstance('kol-split-button', '_access-key', '^1', [], { obsoleteSinceMajor: 3 });
export const SplitButtonRemovePropertyShowDropdown = RemovePropertyNameTask.getInstance('kol-split-button', '_show-dropdown', '^1');
export const SplitButtonRenamePropertyShow = RemovePropertyNameTask.getInstance('kol-split-button', '_show', '^1');
