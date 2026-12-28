import { AbstractTask } from '../../abstract-task';
import { RemovePropertyNameTask } from '../common/RemovePropertyNameTask';

export const RemoveTableMinWidthTasks: AbstractTask[] = [
	RemovePropertyNameTask.getInstance('kol-table-stateful', '_min-width', '^4'),
	RemovePropertyNameTask.getInstance('kol-table-stateless', '_min-width', '^4'),
];
