import React, { FC } from 'react';

import type { KoliBriTableHeaders } from '@public-ui/components';
import { KolTable } from '@public-ui/react';

type Person = { age: number; name: string };

const DATA: Person[] = [
	{ age: 42, name: 'Robin' },
	{ age: 23, name: 'Kim' },
];

const HEADERS: KoliBriTableHeaders = {
	horizontal: [
		[
			{ key: 'name', label: 'Name', sort: (data) => data.sort((a, b) => (a as Person).name.localeCompare((b as Person).name)), textAlign: 'left' },
			{ key: 'age', label: 'Age', sort: (data) => data.sort((a, b) => (a as Person).age - (b as Person).age), textAlign: 'right' },
		],
	],
};

export const Persons: FC = () => <KolTable _caption="Persons" _data={DATA} _headers={HEADERS} _pagination />;
