import ts from 'typescript';

import { getBreakingChangesUrl } from '../../../shares/docs';
import { reportPositions } from '../../../shares/reuse';
import { applyEdits, Edit, forEachScript, getPosition, SCRIPT_FILE_EXTENSIONS } from '../../../shares/script';
import { visitHeaderCells } from '../../../shares/table';
import { AbstractTask } from '../../abstract-task';

/** The width of a table header cell is a number in pixels since KoliBri 4. The task converts pixels and reports all other units. */
class TableWidthToNumberTask extends AbstractTask {
	private constructor(identifier: string) {
		super(identifier, 'Replace the text in "width" of table header cells by a number', SCRIPT_FILE_EXTENSIONS, '<4', [], { appliesSinceMajor: 4 });
	}

	public static getInstance(): TableWidthToNumberTask {
		const identifier = 'kol-table-width-to-number';
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new TableWidthToNumberTask(identifier));
		}
		return this.instances.get(identifier) as TableWidthToNumberTask;
	}

	public run(baseDir: string): void {
		forEachScript(baseDir, 'width', (source, file) => {
			const edits: Edit[] = [];
			this.visitWidths(source, (width) => {
				const pixels = ts.isStringLiteralLike(width) ? /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/.exec(width.text)?.[1] : undefined;
				if (pixels) {
					edits.push({ start: width.getStart(), end: width.getEnd(), text: String(Number(pixels)) });
				}
			});
			applyEdits(file, edits);
		});
	}

	public report(baseDir: string): void {
		const positions: string[] = [];
		forEachScript(baseDir, 'width', (source) => this.visitWidths(source, (width) => positions.push(getPosition(width))));
		reportPositions('Table header cells take "width" as a number in pixels. Replace the texts:', positions, getBreakingChangesUrl(4));
	}

	private visitWidths(source: ts.SourceFile, callback: (width: ts.Expression) => void): void {
		visitHeaderCells(source, (getProperty) => {
			const width = getProperty('width');
			if (width && ts.isPropertyAssignment(width) && (ts.isStringLiteralLike(width.initializer) || ts.isTemplateExpression(width.initializer))) {
				callback(width.initializer);
			}
		});
	}
}

export const TableWidthToNumber = TableWidthToNumberTask.getInstance();
