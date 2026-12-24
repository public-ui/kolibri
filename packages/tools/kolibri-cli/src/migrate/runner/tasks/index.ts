import { AbstractTask } from '../abstract-task';
import { GitIgnoreAddRuleTask } from './common/GitIgnoreAddRuleTask';
import { NpmRcAddRuleTask } from './common/NpmRcAddRuleTask';
import { PnpmWorkspaceSaveExactTask } from './common/PnpmWorkspaceSaveExactTask';
import { TsConfigReconfigureTask } from './common/TsConfigReconfigureTask';
import { VsCodeSettingsReconfigureTask } from './common/VsCodeSettingsReconfigureTask';

export const commonTasks: AbstractTask[] = [];
commonTasks.push(GitIgnoreAddRuleTask.getInstance('.kolibri.config.json', '*'));
commonTasks.push(NpmRcAddRuleTask.getInstance('save-exact=true', '*'));
commonTasks.push(PnpmWorkspaceSaveExactTask.getInstance('*'));
commonTasks.push(VsCodeSettingsReconfigureTask.getInstance('html.customData', ['./node_modules/@public-ui/components/vscode-custom-data.json'], '*'));

// unused
TsConfigReconfigureTask.getInstance(
	'compilerOptions.types',
	{
		compilerOptions: {
			types: ['@public-ui/components'],
		},
	},
	'*',
);
