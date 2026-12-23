import { AbstractTask } from '../../abstract-task';
import { ReportRemovedComponentTask } from './ReportRemovedComponentTask';

const getInstance = ReportRemovedComponentTask.getInstance.bind(ReportRemovedComponentTask);

export const removedComponentTasks: AbstractTask[] = [
	getInstance('kol-button-group', 3, 'Group the buttons with an element of your own, e.g. a flex container.'),
	getInstance('kol-icon-font-awesome', 2, 'Use "kol-icon" with the Font Awesome classes.'),
	getInstance('kol-icon-icofont', 2, 'Use "kol-icon" with the classes of your icon font.'),
	getInstance('kol-indented-text', 3, 'Use an element with a style of your own.'),
	getInstance('kol-input-adapter-leanup', 2, 'Bind the values with the callbacks of the input components.'),
	getInstance('kol-input-radio-group', 2, 'Use "kol-input-radio".'),
	getInstance('kol-link-group', 3, 'Use "kol-nav" or a list of "kol-link".'),
	getInstance('kol-logo', 3, 'Use "kol-image" or an image of your own.'),
	getInstance('kol-symbol', 3, 'Use "kol-icon" or text.'),
	getInstance('kol-toast', 2, 'Use "kol-alert" or a notification of your own.'),
	getInstance('kol-toast-container', 5, 'Use "kol-alert" or a notification of your own.', ['ToasterService', 'ToasterServiceLegacy']),
];
