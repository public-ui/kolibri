import type { Stringified } from '../../types/common';
import type { KoliBriTableDataType } from '../table-data';

export type KoliBriTableRender = <T>(domNode: HTMLElement, cell: KoliBriTableCell, tupel: T, data: T[]) => string | void;

export type KoliBriTableCellTextAlign = 'center' | 'left' | 'right' | 'justify';
export type KoliBriSortDirection = 'ASC' | 'DESC' | 'NOS';

export type KoliBriTableCell = {
	colIndex?: number;
	colSpan?: number;
	/** that's actually the row data! */
	data?: KoliBriTableDataType;
	label: string;
	render?: KoliBriTableRender;
	rowSpan?: number;
	textAlign?: KoliBriTableCellTextAlign;
	width?: number;
};

export type KoliBriTableHeaderCell = KoliBriTableCell & {
	headerCell?: true;
	hidable?: boolean;
	key?: string;
	resizable?: boolean;
	sortable?: boolean;
	sortDirection?: KoliBriSortDirection;
	sortOrder?: number;
	visible?: boolean;
};

export type TableHeaderCells = {
	horizontal?: KoliBriTableHeaderCell[][];
	vertical?: KoliBriTableHeaderCell[][];
};

/**
 * Defines the horizontal and vertical table header cells.
 */
export type TableHeaderCellsPropType = Stringified<TableHeaderCells>;
