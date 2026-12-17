import { KolTabs } from '@public-ui/react-v19';
import type { FC } from 'react';
import React, { useState } from 'react';
import { SampleBlock } from '../SampleBlock';
import { SampleDescription } from '../SampleDescription';

export const CreateButton: FC = () => {
	const [tabs, setTabs] = useState([
		{
			_label: 'First tab',
		},
		{
			_label: 'Second Tab',
		},
	]);

	const [selected, setSelected] = useState(0);

	const addTab = () => {
		setTabs([
			...tabs,
			{
				_label: `Tab #${tabs.length + 1}`,
			},
		]);
		setTimeout(() => setSelected(tabs.length + 1), 50);
	};

	const [tabs2, setTabs2] = useState([
		{
			_label: 'First tab',
		},
		{
			_label: 'Second Tab',
		},
	]);

	const addTab2 = () => {
		setTabs2([
			...tabs2,
			{
				_label: `Tab #${tabs.length + 1}`,
			},
		]);
	};

	return (
		<>
			<SampleDescription>
				<p>This samples shows KolTabs with a &quot;create tab&quot; button. First sample also selects the new tab after creating.</p>
			</SampleDescription>

			<SampleBlock id="create-button-with-select">
				<KolTabs _tabs={tabs} className="mt-4" _label="Tabs with create button and selection" _hasCreateButton _on={{ onCreate: addTab }} _selected={selected}>
					{tabs.map((tab, index) => (
						<p key={`tab-${index}`} slot={`tab-${index}`}>
							Contents of {tab._label}
						</p>
					))}

					<p slot="tab-1">Contents of Tab 2</p>
				</KolTabs>
			</SampleBlock>

			<SampleBlock id="create-button">
				<KolTabs _tabs={tabs2} className="mt-4" _label="Tabs with create button" _hasCreateButton _on={{ onCreate: addTab2 }}>
					{tabs2.map((tab, index) => (
						<p key={`tab-${index}`} slot={`tab-${index}`}>
							Contents of {tab._label}
						</p>
					))}

					<p slot="tab-1">Contents of Tab 2</p>
				</KolTabs>
			</SampleBlock>
		</>
	);
};
