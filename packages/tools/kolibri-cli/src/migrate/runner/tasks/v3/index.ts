import { AbstractTask } from '../../abstract-task';
import { AbbrRemovePropertyTooltipAlign } from './abbr';
import { AllInputTasks } from './all-input';
import { AngularReportModule } from './angular-module';
import { InputFileRemovePropertyValue } from './input-file';
import { ModalRemovePropertyActiveElement, ModalReportActiveElement } from './modal';
import { SelectSingleValue } from './select-value';
import { TableReportAsTd } from './table-as-td';
import { TableSortToCompareFn } from './table-sort';
import { TextareaUpdatePropertyValue_Resize_Both, TextareaUpdatePropertyValue_Resize_Horizontal } from './textarea';
import { ToasterRenameProperties } from './toaster';

export const v3Tasks: AbstractTask[] = [];

v3Tasks.push(TextareaUpdatePropertyValue_Resize_Both);
v3Tasks.push(TextareaUpdatePropertyValue_Resize_Horizontal);
v3Tasks.push(AbbrRemovePropertyTooltipAlign);
v3Tasks.push(AngularReportModule);
v3Tasks.push(ModalRemovePropertyActiveElement);
v3Tasks.push(ModalReportActiveElement);
v3Tasks.push(InputFileRemovePropertyValue);
v3Tasks.push(...AllInputTasks);
v3Tasks.push(SelectSingleValue);
v3Tasks.push(TableReportAsTd);
v3Tasks.push(TableSortToCompareFn);
v3Tasks.push(ToasterRenameProperties);
