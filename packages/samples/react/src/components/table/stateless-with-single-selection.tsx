import type { KoliBriTableCell, KoliBriTableSelection, KoliBriTableSelectionKeys } from '@public-ui/components';
import { createReactRenderElement, KolButton, KolTableStateless } from '@public-ui/react-v19';
import type { FC } from 'react';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useAlert } from '../../hooks/useAlert';
import { getRoot } from '../../shares/react-roots';
import { SnapshotContext } from '../../shares/SnapshotContext';
import { SampleBlock } from '../SampleBlock';
import { SampleDescription } from '../SampleDescription';

type SelectionValue = string | number;
type KolTableStatelessElement = {
	addEventListener: (type: string, listener: (event: CustomEvent<SelectionValue[]>) => void) => void;
	removeEventListener: (type: string, listener: (event: CustomEvent<SelectionValue[]>) => void) => void;
};

const DATA = [
	{ id: '1001', name: 'Foo Bar', internalIdentifier: `AAA1001` },
	{ id: '1002', name: 'Foo Baz', internalIdentifier: `AAA1002` },
	{ id: '1003', name: 'Foo Disabled', internalIdentifier: `AAA1003` },
];
type Data = (typeof DATA)[0];

function KolButtonWrapper({ label }: { label: string }) {
	const { dummyClickEventHandler } = useAlert();

	const dummyEventHandler = {
		onClick: dummyClickEventHandler,
	};

	return <KolButton _label={label} _on={dummyEventHandler} />;
}

export const TableStatelessWithSingleSelection: FC = () => {
	const isSnapshot = useContext(SnapshotContext);
	const [selectedKeys, setSelectedKeys] = useState<KoliBriTableSelectionKeys>(['1002']);

	const selection: KoliBriTableSelection = {
		label: (row) => `Selection for ${(row as Data).name}`,
		multiple: false,
		selectedKeys,
		disabledKeys: ['AAA1003'],
		keyPropertyName: 'internalIdentifier',
	};

	const kolTableStatelessRef = useRef<HTMLKolTableStatelessElement>(null);

	const handleSelectionChangeEvent = useCallback(({ detail: selection }: CustomEvent<SelectionValue[]>) => {
		console.log('Selection change via event', selection);
	}, []);
	const handleSelectionChangeCallback = useCallback((_event: Event, selection: SelectionValue[]) => {
		console.log('Selection change via callback', selection);
		setSelectedKeys(selection);
	}, []);

	useEffect(() => {
		const tableElement = kolTableStatelessRef.current as unknown as KolTableStatelessElement | null;
		const selectionChangeEvent = 'kolSelectionChange';
		tableElement?.addEventListener(selectionChangeEvent, handleSelectionChangeEvent);

		return () => {
			tableElement?.removeEventListener(selectionChangeEvent, handleSelectionChangeEvent);
		};
	}, [kolTableStatelessRef, handleSelectionChangeEvent]);

	const renderButton = useCallback((element: HTMLElement, cell: KoliBriTableCell) => {
		const data = (cell as { data?: Data }).data;
		const id = data?.id;
		getRoot(createReactRenderElement(element)).render(<KolButtonWrapper label={`Click ${id}`} />);
	}, []);

	return (
		<>
			<SampleDescription>
				<p>This sample shows KolTableStateless with checkboxes for selection enabled.</p>
			</SampleDescription>

			<SampleBlock id="single-selection" className="w-full" fitContent>
				<KolTableStateless
					_label="Table with selection checkboxes"
					_headers={{
						horizontal: [
							[
								{ key: 'id', label: '#ID', textAlign: 'left', width: 100 },
								{ key: 'name', label: 'Name', textAlign: 'left', width: 200 },
								/* The column is left out of snapshots: its KolButton is not under test. */
								...(isSnapshot ? [] : [{ key: 'action', label: 'Action', textAlign: 'left' as const, render: renderButton, width: 200 }]),
							],
						],
					}}
					_data={DATA}
					_selection={selection}
					_on={{ onSelectionChange: handleSelectionChangeCallback }}
					className="block"
					ref={kolTableStatelessRef}
				/>
			</SampleBlock>
		</>
	);
};
