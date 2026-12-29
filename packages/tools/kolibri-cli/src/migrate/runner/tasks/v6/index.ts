import { AbstractTask } from '../../abstract-task';
import { ScssRenameBlockTask } from '../common/ScssRenameBlockTask';
import { RenameTagNameKolInputCheckboxToKolCheckbox } from './checkbox';
import { RenameCheckboxVariantToTagNameTask } from './checkbox-variant';

export const v6Tasks: AbstractTask[] = [];

v6Tasks.push(RenameCheckboxVariantToTagNameTask.getInstance('^5'));
v6Tasks.push(RenameTagNameKolInputCheckboxToKolCheckbox);

/* The label around the native checkbox gives up the block name `kol-checkbox` before the field takes it over. */
const renameCheckboxControlBlock = ScssRenameBlockTask.getInstance('kol-checkbox', 'kol-checkbox-control', '^5', [], { appliesSinceMajor: 6 });
v6Tasks.push(renameCheckboxControlBlock);
v6Tasks.push(ScssRenameBlockTask.getInstance('kol-input-checkbox', 'kol-checkbox', '^5', [renameCheckboxControlBlock], { appliesSinceMajor: 6 }));
