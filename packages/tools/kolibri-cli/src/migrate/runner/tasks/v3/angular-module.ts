import { getImportedName, getNamedImports } from '../../../shares/script';
import { ReportCodeTask } from '../common/ReportCodeTask';

export const AngularReportModule = ReportCodeTask.getInstance('angular-report-kolibri-module', {
	find: (source) =>
		getNamedImports(source, (specifier) => specifier.startsWith('@public-ui/angular-')).filter((specifier) => getImportedName(specifier) === 'KoliBriModule'),
	keyword: 'KoliBriModule',
	message:
		'The Angular adapters export no "KoliBriModule" anymore. Import the components you use, e.g. "KolButton", into the "imports" of your component or module:',
	removedInMajor: 3,
	title: 'Report imports of the "KoliBriModule"',
});
