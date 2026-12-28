import type { ComponentPropsOptional, ComponentPropsRequired } from '../../generic-types';
import type { Stringified } from '../../types/common';
import { parseJson } from '../../utils/prop.validators';
import type { PropColor } from '../color/color';
import type { Prop } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import type { KoliBriIconsProp } from '../icons/icons';
import type { PropLabelLangSegments } from '../label/label';
import type { LinkProps } from '../links/link';
import type { InternalButtonProps } from '../smart-button';
import type { KoliBriTableDataType } from '../table-data';
import type { KoliBriSortDirection, KoliBriTableHeaderCell, TableHeaderCells } from './cells';

/**
 * Action column item type that can be either a button or a link.
 */
export type ActionColumnPropType =
	| ({
			type: 'button';
	  } & InternalButtonProps)
	| ({
			type: 'link';
	  } & LinkProps);

/**
 * State column item type that can be either a button or a link.
 */
export type StateColumnPropType = {
	type: 'badge';
} & BadgeProps;

export type KoliBriDataCompareFn = (a: KoliBriTableDataType, b: KoliBriTableDataType, sortDirection?: KoliBriSortDirection) => number;

export type DefaultHeaderCell = KoliBriTableHeaderCell & {
	type?: 'default';
	compareFn?: KoliBriDataCompareFn;
	sortDirection?: KoliBriSortDirection;
};

export type KoliBriTableHeaderCellWithLogic = DefaultHeaderCell | ActionColumnHeaderCell | StateColumnHeaderCell;

/**
 * Action column header cell that defines actions for each row.
 * The actions function receives the row data and returns an array of action items (buttons or links).
 */
export type ActionColumnHeaderCell = KoliBriTableHeaderCell & {
	type: 'action';
	actions: (row: KoliBriTableDataType) => ActionColumnPropType[];
};

/**
 * State column header cell that defines states for each row.
 * The states function receives the row data and returns an array of state items (badges).
 */
export type StateColumnHeaderCell = KoliBriTableHeaderCell & {
	type: 'state';
};

export type KoliBriTableHeaders = {
	horizontal?: KoliBriTableHeaderCellWithLogic[][];
	vertical?: KoliBriTableHeaderCellWithLogic[][];
};

type RequiredBadgeProps = PropLabelLangSegments;
type OptionalBadgeProps = {
	icons: Stringified<KoliBriIconsProp>;
	color: Stringified<PropColor>;
	smartButton: Stringified<InternalButtonProps>;
};

export type BadgeProps = ComponentPropsRequired<RequiredBadgeProps> & ComponentPropsOptional<OptionalBadgeProps>;

/**
 * Horizontal and vertical header cells of a table, normalized so that both directions are always
 * arrays — an omitted direction renders exactly like an empty one.
 */
export type TableHeaders = Required<KoliBriTableHeaders>;
export type TableHeadersProp = Prop<'headers', Stringified<TableHeaderCells>, TableHeaders>;

const isHeaderRows = (rows: unknown): rows is KoliBriTableHeaderCellWithLogic[][] => Array.isArray(rows) && rows.every((row) => Array.isArray(row));

function normalizeTableHeaders(value: unknown): TableHeaders {
	const headers = typeof value === 'string' ? parseJson<unknown>(value) : value;
	if (typeof headers !== 'object' || headers === null) {
		throw new Error('Invalid table headers: expected an object.');
	}
	const { horizontal = [], vertical = [] } = headers as KoliBriTableHeaders;
	if (!isHeaderRows(horizontal) || !isHeaderRows(vertical)) {
		throw new Error('Invalid table headers: horizontal and vertical must be arrays of header rows.');
	}
	return { horizontal, vertical };
}

/** A header width, when given, must be a number of pixels. */
function hasNumericWidths({ horizontal, vertical }: TableHeaders): boolean {
	return [...horizontal, ...vertical].every((row) => row.every((cell) => cell.width === undefined || typeof cell.width === 'number'));
}

export const tableHeadersProp = createPropDefinition<TableHeadersProp>('headers', { horizontal: [], vertical: [] }, normalizeTableHeaders, hasNumericWidths);
