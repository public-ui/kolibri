import ts from 'typescript';

import { visit } from './script';

/** Visits the objects that have the label of a header cell, in files that use a table of KoliBri. */
export function visitHeaderCells(source: ts.SourceFile, callback: (getProperty: (name: string) => ts.ObjectLiteralElementLike | undefined) => void): void {
	if (!/KolTable|KoliBriTable|kol-table/.test(source.text)) {
		return;
	}
	visit(source, (node) => {
		if (ts.isObjectLiteralExpression(node)) {
			const getProperty = (name: string) => node.properties.find((property) => property.name?.getText().replace(/['"]/g, '') === name);
			if (getProperty('label')) {
				callback(getProperty);
			}
		}
	});
}
