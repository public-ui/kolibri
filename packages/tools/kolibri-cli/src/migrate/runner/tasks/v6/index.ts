import { AbstractTask } from '../../abstract-task';
import { ScssRenameBlockTask } from '../common/ScssRenameBlockTask';
import { RenameTagNameKolInputCheckboxToKolCheckbox } from './checkbox';
import { RenameCheckboxVariantToTagNameTask } from './checkbox-variant';

export const v6Tasks: AbstractTask[] = [];

v6Tasks.push(RenameCheckboxVariantToTagNameTask.getInstance('^5'));
v6Tasks.push(RenameTagNameKolInputCheckboxToKolCheckbox);
v6Tasks.push(ScssRenameBlockTask.getInstance('kol-input-checkbox', 'kol-checkbox', '^5', [], { appliesSinceMajor: 6 }));
