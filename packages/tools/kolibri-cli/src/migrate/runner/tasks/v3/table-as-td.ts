import ts from 'typescript';

import { visitHeaderCells } from '../../../shares/table';
import { ReportCodeTask } from '../common/ReportCodeTask';

export const TableReportAsTd = ReportCodeTask.getInstance('kol-table-report-as-td', {
	find: (source) => {
		const properties: ts.Node[] = [];
		visitHeaderCells(source, (getProperty) => {
			const property = getProperty('asTd');
			if (property) {
				properties.push(property);
			}
		});
		return properties;
	},
	keyword: 'asTd',
	message: 'Table header cells do not support "asTd" anymore and always render a "th". Remove the property and check the header:',
	removedInMajor: 3,
	title: 'Report "asTd" of table header cells',
});
