import type { KoliBriTableDataType } from '../../schema';
import { KolTableStateful } from './component';

/**
 * Regression test for #11823: the rows shown by the table must follow the page size that the pagination
 * resolves, so that a `_pageSize` outside of `_pageSizeOptions` does not hide rows.
 */
type Internal = {
	componentWillRender: () => void;
	pageEndSlice: number;
	showPagination: boolean;
	pagination: { _page: number; _pageSize: number; _max: number; _pageSizeOptions?: number[] };
	sortedData: KoliBriTableDataType[];
};

describe('KolTableStateful page size (#11823)', () => {
	it('shows the rows of the page size that the pagination resolves', () => {
		const table = new KolTableStateful() as unknown as Internal;
		table.showPagination = true;
		table.pagination = { _page: 1, _pageSize: 2, _max: 0 };
		table.sortedData = [1, 2, 3, 4].map((id) => ({ id }));

		table.componentWillRender();

		expect(table.pageEndSlice).toBe(4);
	});
});
