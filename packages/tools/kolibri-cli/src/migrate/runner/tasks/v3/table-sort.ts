import ts from 'typescript';

import { getBreakingChangesUrl } from '../../../shares/docs';
import { reportPositions } from '../../../shares/reuse';
import { applyEdits, Edit, forEachScript, getPosition, SCRIPT_FILE_EXTENSIONS, visit } from '../../../shares/script';
import { AbstractTask } from '../../abstract-task';

/** Signature of `compareFn`. The assertion to it takes a row type that is an interface only by way of `unknown`. */
const COMPARE_FN_TYPE = '(a: Record<string, unknown>, b: Record<string, unknown>) => number';

type SortFunction = ts.ArrowFunction | ts.FunctionExpression | ts.MethodDeclaration;
type CompareFunction = ts.ArrowFunction | ts.FunctionExpression;

/**
 * The header cells of the tables sort with `compareFn(a, b)` instead of `sort(data)` since KoliBri 3. The task converts
 * the functions that only call `data.sort((a, b) => …)` and reports all others.
 */
class TableSortToCompareFnTask extends AbstractTask {
	private constructor(identifier: string) {
		super(identifier, 'Replace "sort" of table header cells by "compareFn"', SCRIPT_FILE_EXTENSIONS, '<3', [], { appliesSinceMajor: 3 });
	}

	public static getInstance(): TableSortToCompareFnTask {
		const identifier = 'kol-table-sort-to-compare-fn';
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new TableSortToCompareFnTask(identifier));
		}
		return this.instances.get(identifier) as TableSortToCompareFnTask;
	}

	public run(baseDir: string): void {
		forEachScript(baseDir, 'sort', (source, file) => {
			const edits: Edit[] = [];
			this.visitHeaderCellSorts(source, (property, hasKey) => {
				// Cells without a key are not sortable with `compareFn`.
				const compareFn = hasKey ? this.convert(property) : undefined;
				if (compareFn) {
					edits.push({ start: property.getStart(), end: property.getEnd(), text: `compareFn: ${compareFn}` });
				}
			});
			applyEdits(file, edits);
		});
	}

	public report(baseDir: string): void {
		const positions: string[] = [];
		forEachScript(baseDir, 'sort', (source) => this.visitHeaderCellSorts(source, (property) => positions.push(getPosition(property))));
		reportPositions(
			'Table header cells sort with "compareFn(a, b)" and a "key" instead of "sort(data)". Replace the functions:',
			positions,
			getBreakingChangesUrl(3),
		);
	}

	private visitHeaderCellSorts(source: ts.SourceFile, callback: (property: ts.ObjectLiteralElementLike, hasKey: boolean) => void): void {
		if (!/KolTable|KoliBriTable/.test(source.text)) {
			return;
		}
		visit(source, (node) => {
			if (ts.isObjectLiteralExpression(node)) {
				const getProperty = (name: string) => node.properties.find((property) => property.name?.getText().replace(/['"]/g, '') === name);
				const sort = getProperty('sort');
				if (sort && getProperty('label')) {
					callback(sort, getProperty('key') !== undefined);
				}
			}
		});
	}

	private convert(property: ts.ObjectLiteralElementLike): string | undefined {
		const sort = ts.isPropertyAssignment(property) ? property.initializer : property;
		if (!(ts.isArrowFunction(sort) || ts.isFunctionExpression(sort) || ts.isMethodDeclaration(sort)) || sort.parameters.length !== 1) {
			return undefined;
		}
		const [parameter] = sort.parameters;
		const compare = this.getCompareFunction(sort, parameter.name.getText());
		if (!compare) {
			return undefined;
		}
		const rowType = this.getRowType(parameter.type);
		if (!rowType || compare.parameters.some(({ type }) => type)) {
			return compare.getText();
		}
		const start = compare.getStart();
		const text = [...compare.parameters]
			.reverse()
			.reduce((result, { name }) => `${result.slice(0, name.getEnd() - start)}: ${rowType}${result.slice(name.getEnd() - start)}`, compare.getText());
		return `(${text}) as unknown as ${COMPARE_FN_TYPE}`;
	}

	/** The callback of `data.sort(callback)`, if the call is all the function does. */
	private getCompareFunction(sort: SortFunction, dataName: string): CompareFunction | undefined {
		let body: ts.Node | undefined = sort.body;
		if (body && ts.isBlock(body)) {
			const [statement] = body.statements;
			body = body.statements.length === 1 && ts.isReturnStatement(statement) ? statement.expression : undefined;
		}
		if (!body || !ts.isCallExpression(body) || body.arguments.length !== 1 || body.expression.getText() !== `${dataName}.sort`) {
			return undefined;
		}
		const [compare] = body.arguments;
		if (!(ts.isArrowFunction(compare) || ts.isFunctionExpression(compare)) || compare.parameters.length === 0) {
			return undefined;
		}
		let usesData = false;
		visit(compare.body, (node) => {
			usesData ||= ts.isIdentifier(node) && node.text === dataName;
		});
		// A single parameter without parentheses takes no type annotation.
		return usesData || (compare.parameters.length === 1 && !compare.getText().startsWith('(')) ? undefined : compare;
	}

	private getRowType(type?: ts.TypeNode): string | undefined {
		if (type && ts.isArrayTypeNode(type)) {
			return type.elementType.getText();
		}
		if (type && ts.isTypeReferenceNode(type) && type.typeName.getText() === 'Array') {
			return type.typeArguments?.[0].getText();
		}
		return undefined;
	}
}

export const TableSortToCompareFn = TableSortToCompareFnTask.getInstance();
