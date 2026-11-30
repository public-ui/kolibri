import type { KoliBriTableHeaderCell, KoliBriTableHeaders } from '@public-ui/components';
import { KolInputCheckbox, KolPagination, KolTableStateless } from '@public-ui/react-v19';
import type { FC } from 'react';
import React, { useEffect, useState } from 'react';
import { SampleBlock } from '../SampleBlock';
import { SampleDescription } from '../SampleDescription';

import type { ComplexData } from './test-complex-data';
import { COMPLEX_DATA } from './test-complex-data';

type SortDirection = NonNullable<KoliBriTableHeaderCell['sortDirection']>;
type SortKey = 'common_name' | 'id' | 'scientific_name';
type Sort = { direction: SortDirection; key: SortKey } | null;

const COLUMNS: { key: SortKey; label: string; textAlign: 'left' | 'right' }[] = [
	{ key: 'id', label: 'ID', textAlign: 'right' },
	{ key: 'common_name', label: 'Common name', textAlign: 'left' },
	{ key: 'scientific_name', label: 'Scientific name', textAlign: 'left' },
];

const NEXT_DIRECTION: Record<SortDirection, SortDirection> = { ASC: 'DESC', DESC: 'NOS', NOS: 'ASC' };

/** Single sort: the clicked column cycles NOS → ASC → DESC → NOS, every other column is reset to NOS. */
const getNextSort = (sort: Sort, key: SortKey): Sort => {
	const direction = NEXT_DIRECTION[sort?.key === key ? sort.direction : 'NOS'];
	return direction === 'NOS' ? null : { direction, key };
};

const createHeaders = (sort: Sort): KoliBriTableHeaders => ({
	horizontal: [
		COLUMNS.map(({ key, label, textAlign }) => ({
			key,
			label,
			sortDirection: sort?.key === key ? sort.direction : 'NOS',
			textAlign,
			width: 160,
		})),
	],
});

/** Delay of the loading indicator in ms, so a screen reader receives the sort change apart from the loading alert. */
const LOADING_INDICATOR_DELAY = 100;

/** Simulates a backend that sorts and pages the data. */
const fetchData = (sort: Sort): Promise<ComplexData[]> =>
	new Promise((resolve) =>
		setTimeout(() => {
			const data = [...COMPLEX_DATA];
			if (sort) {
				const factor = sort.direction === 'DESC' ? -1 : 1;
				data.sort((a, b) => factor * String(a[sort.key]).localeCompare(String(b[sort.key]), undefined, { numeric: true }));
			}
			resolve(data.slice(0, 15));
		}, 500),
	);

export const TableStatelessAsync: FC = () => {
	const [complexData, setComplexData] = useState<ComplexData[]>([]);
	const [loading, setLoading] = useState<boolean>(true);
	const [showLoading, setShowLoading] = useState<boolean>(true);
	const [sort, setSort] = useState<Sort>(null);
	const [sortImmediately, setSortImmediately] = useState<boolean>(true);

	const loadData = (nextSort: Sort) => {
		if (sortImmediately) {
			// The sort state changes in a render of its own; the loading indicator follows after LOADING_INDICATOR_DELAY.
			setSort(nextSort);
			setTimeout(() => setLoading(true), LOADING_INDICATOR_DELAY);
		} else {
			setLoading(true);
		}
		void fetchData(nextSort).then((data) => {
			setComplexData(data);
			if (!sortImmediately) {
				// The sort state changes in the same render as the data and the loading state.
				setSort(nextSort);
			}
			setLoading(false);
		});
	};

	useEffect(() => {
		void fetchData(null).then((data) => {
			setComplexData(data);
			setLoading(false);
		});
	}, []);

	return (
		<>
			<SampleDescription>
				<p>
					This sample shows how KolTableStateless can be used async and with KolPagination. Sorting is done by a simulated backend, paging is not functional
					here.
				</p>
				<p>
					The table does not manage a sort state: the application sets the <code>sortDirection</code> of the header cells. Setting it immediately on{' '}
					<code>onSort</code>, before the data is loaded, lets screen readers announce the new sort state of the focused column header.
				</p>
			</SampleDescription>

			<div className="flex flex-col gap-2">
				<KolInputCheckbox
					_checked={sortImmediately}
					_label="Set sort direction immediately (before loading)"
					_variant="switch"
					_on={{
						onChange: (_event, value) => {
							setSortImmediately(Boolean(value));
						},
					}}
				/>
				<KolInputCheckbox
					_checked={showLoading}
					_label="Show loading indicator"
					_variant="switch"
					_on={{
						onChange: (_event, value) => {
							setShowLoading(Boolean(value));
						},
					}}
				/>
			</div>

			<SampleBlock id="async" className="w-full relative">
				<KolTableStateless
					_label="Table for demonstration purposes"
					_loading={showLoading && loading}
					_headers={createHeaders(sort)}
					_data={complexData}
					_on={{
						onSort: (_event, payload) => loadData(getNextSort(sort, payload.key as SortKey)),
					}}
				/>
				<KolPagination
					_max={200}
					_page={1}
					_siblingCount={0}
					_boundaryCount={2}
					_pageSize={15}
					_on={{
						onChangePage: () => loadData(sort),
					}}
				/>
			</SampleBlock>
		</>
	);
};
