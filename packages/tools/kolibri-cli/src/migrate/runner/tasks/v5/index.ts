import { AbstractTask } from '../../abstract-task';
import { RenameReactAdapterPackages } from './react-adapter';
import { RemoveAllowMarkdownTask } from './remove-allow-markdown';
import { RenameTableStatelessHeaderCellsToHeaders } from './table-stateless-headers';
import { RemoveTagNameKolTooltipWc } from './tooltip';

export const v5Tasks: AbstractTask[] = [];

v5Tasks.push(RemoveAllowMarkdownTask.getInstance('^4'));
v5Tasks.push(RenameReactAdapterPackages);
v5Tasks.push(RemoveTagNameKolTooltipWc);
v5Tasks.push(...RenameTableStatelessHeaderCellsToHeaders);
