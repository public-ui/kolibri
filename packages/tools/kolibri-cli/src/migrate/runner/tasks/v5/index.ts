import { AbstractTask } from '../../abstract-task';
import { ReplaceCustomClassTasks } from './custom-class';
import { ImportIconFonts } from './icon-fonts';
import { RenameReactAdapterPackages } from './react-adapter';
import { RemoveReactLoader } from './react-loader';
import { RemoveAllowMarkdownTask } from './remove-allow-markdown';
import { RenameTableStatelessHeaderCellsToHeaders } from './table-stateless-headers';
import { ReplaceThemesMetaPackage } from './themes';
import { RemoveTagNameKolTooltipWc } from './tooltip';

export const v5Tasks: AbstractTask[] = [];

v5Tasks.push(RemoveAllowMarkdownTask.getInstance('^4'));
v5Tasks.push(RenameReactAdapterPackages);
v5Tasks.push(RemoveReactLoader);
v5Tasks.push(ReplaceThemesMetaPackage);
v5Tasks.push(ImportIconFonts);
v5Tasks.push(RemoveTagNameKolTooltipWc);
v5Tasks.push(...RenameTableStatelessHeaderCellsToHeaders);
v5Tasks.push(...ReplaceCustomClassTasks);
