import type { KoliBriTableHeaders } from '@public-ui/components';
import { createReactRenderElement, KolButton, KolTableStateful } from '@public-ui/react-v19';
import type { FC } from 'react';
import React, { useRef } from 'react';
import { SampleBlock } from '../components/SampleBlock';
import { SampleDescription } from '../components/SampleDescription';
import { useAlert } from '../hooks/useAlert';
import { getRoot } from '../shares/react-roots';

const RowActions: FC<{ label: string }> = () => {
	const { dummyClickEventHandler } = useAlert();
	const editButtonRef = useRef<HTMLKolButtonElement | null>(null);
	const deleteButtonRef = useRef<HTMLKolButtonElement | null>(null);

	const handleKeyUp = (event: React.KeyboardEvent<HTMLDivElement>) => {
		switch (event.code) {
			case 'KeyE':
				void editButtonRef.current?.focus();
				dummyClickEventHandler();
				return;
			case 'KeyD':
				void deleteButtonRef.current?.focus();
				dummyClickEventHandler();
				return;
		}
	};

	return (
		<div
			style={{
				display: 'flex',
				gap: 'calc(10rem / var(--kolibri-root-font-size, 16))',
			}}
			onKeyUp={handleKeyUp}
		>
			<KolButton ref={editButtonRef} _label={'Edit'} _shortKey={'e'} _on={{ onClick: dummyClickEventHandler }} />
			<KolButton ref={deleteButtonRef} _label={'Delete'} _shortKey={'d'} _variant={'danger'} _on={{ onClick: dummyClickEventHandler }} />
		</div>
	);
};

export const ButtonShortkeyTable: FC = () => {
	type Data = {
		label: string;
	};
	const DATA: Data[] = [
		{
			label: 'Row 1',
		},
		{
			label: 'Row 2',
		},
		{
			label: 'Row 3',
		},
		{
			label: 'Row 4',
		},
	];

	const HEADERS: KoliBriTableHeaders = {
		horizontal: [
			[
				{
					label: 'Label',
					key: 'label',
					textAlign: 'left',
					width: 200,
				},
				{
					label: 'Actions',
					key: 'actions',
					textAlign: 'left',
					width: 150,
					render: (el, cell) => {
						const data = cell.data as Data | undefined;
						if (!data?.label) {
							return;
						}
						getRoot(createReactRenderElement(el)).render(<RowActions label={data.label} />);
					},
				},
			],
		],
	};

	return (
		<>
			<SampleDescription>
				<p>
					This scenario demonstrates an interactive table where each row contains buttons with shortcut keys. The shortcut keys provide visual keyboard
					indicators and are also functionally implemented.
				</p>
				<p>
					<strong>How to use:</strong> Move focus within one of the &quot;Actions&quot; cells and press &quot;e&quot; to edit or &quot;d&quot; to delete the
					corresponding row.
				</p>
			</SampleDescription>

			<div className="grid gap-8">
				<SampleBlock id="interactive-table-button" heading="Interactive Table with Button Shortkeys">
					<KolTableStateful
						_label={`Interactive table with shortkey buttons in each row`}
						_data={DATA}
						_headers={HEADERS}
						_pagination={{
							_page: 1,
						}}
					/>
				</SampleBlock>
			</div>
		</>
	);
};
