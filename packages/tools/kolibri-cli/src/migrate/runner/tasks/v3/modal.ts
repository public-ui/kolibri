import ts from 'typescript';

import { visit } from '../../../shares/script';
import { RemovePropertyNameTask } from '../common/RemovePropertyNameTask';
import { ReportCodeTask } from '../common/ReportCodeTask';

export const ModalRemovePropertyActiveElement = RemovePropertyNameTask.getInstance('kol-modal', '_active-element', '>=2 <4');

export const ModalReportActiveElement = ReportCodeTask.getInstance('kol-modal-report-active-element', {
	find: (source) => {
		const nodes: ts.Node[] = [];
		if (/kol-?(modal|dialog)/i.test(source.text)) {
			visit(source, (node) => {
				if (ts.isPropertyAccessExpression(node) && node.name.text === '_activeElement' && node.expression.kind !== ts.SyntaxKind.ThisKeyword) {
					nodes.push(node);
				}
			});
		}
		return nodes;
	},
	keyword: '_activeElement',
	message:
		'The modal does not open and close with "_activeElement" anymore. Call "openModal()" and "closeModal()", since version 4 "showModal()" and "close()" of "kol-dialog":',
	removedInMajor: 3,
	title: 'Report "_activeElement" of modal references',
});
