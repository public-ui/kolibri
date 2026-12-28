import { AbstractTask } from '../../abstract-task';
import { RenameCheckboxVariantToTagNameTask } from './checkbox-variant';

export const v6Tasks: AbstractTask[] = [];

v6Tasks.push(RenameCheckboxVariantToTagNameTask.getInstance('^5'));
