import type { FC } from 'react';
import React, { useState } from 'react';

import { KolButton, KolHeading, KolTabs } from '@public-ui/react-v19';
import { SampleBlock } from '../SampleBlock';
import { SampleDescription } from '../SampleDescription';

const logSelect = () => (_event: Event, index: number) => console.log('select', index);

const tabsDisabledFirst = [{ _disabled: true, _label: 'Alpha (disabled)' }, { _label: 'Beta' }, { _label: 'Gamma' }];
const tabsDisabledLast = [{ _label: 'Alpha' }, { _label: 'Beta' }, { _disabled: true, _label: 'Gamma (disabled)' }];
const threeTabs = [{ _label: 'Alpha' }, { _label: 'Beta' }, { _label: 'Gamma' }];
const fourTabs = [{ _label: 'Alpha' }, { _label: 'Beta' }, { _label: 'Gamma' }, { _label: 'Delta' }];
const twoTabs = [{ _label: 'Alpha' }, { _label: 'Beta' }];

export const TabsDisabled: FC = () => {
	const [shrunkTabs, setShrunkTabs] = useState(fourTabs);

	return (
		<>
			<SampleDescription>
				<p>
					This sample shows keyboard rotation across disabled tabs and how a set <code>_selected</code> clamps into the list. Open the browser console to watch
					the <code>select</code> events — the disabled tab must never log one.
				</p>
			</SampleDescription>

			<div className="grid gap-8">
				<div className="grid gap-4">
					<KolHeading _level={2} _label="1 · ArrowLeft rotates past a disabled first tab" />
					<SampleBlock id="disabled-first">
						<KolTabs _label="Tabs with disabled first tab" _on={{ onSelect: logSelect() }} _selected={1} _tabs={tabsDisabledFirst}>
							<p slot="tab-1">Contents of Tab 2</p>
							<p slot="tab-2">Contents of Tab 3</p>
						</KolTabs>
					</SampleBlock>
					<p>Click &quot;Beta&quot;, then press ArrowLeft — the selection rotates to &quot;Gamma&quot;.</p>
				</div>

				<div className="grid gap-4">
					<KolHeading _level={2} _label="2 · ArrowRight rotates past a disabled last tab" />
					<SampleBlock id="disabled-last">
						<KolTabs _label="Tabs with disabled last tab" _on={{ onSelect: logSelect() }} _selected={1} _tabs={tabsDisabledLast}>
							<p slot="tab-0">Contents of Tab 1</p>
							<p slot="tab-1">Contents of Tab 2</p>
						</KolTabs>
					</SampleBlock>
					<p>Click &quot;Beta&quot;, then press ArrowRight — the selection rotates to &quot;Alpha&quot;.</p>
				</div>

				<div className="grid gap-4">
					<KolHeading _level={2} _label="3 · A set _selected clamps into the list" />
					<SampleBlock id="selected-beyond-list">
						<KolTabs _label="Tabs with _selected 5" _selected={5} _tabs={threeTabs}>
							<p slot="tab-0">Contents of Tab 1</p>
							<p slot="tab-1">Contents of Tab 2</p>
							<p slot="tab-2">Contents of Tab 3</p>
						</KolTabs>
					</SampleBlock>
					<p>&quot;_selected 5&quot; shows &quot;Gamma&quot; selected; the sample below with &quot;_selected -1&quot; shows &quot;Alpha&quot;.</p>
					<SampleBlock id="selected-below-zero">
						<KolTabs _label="Tabs with _selected -1" _selected={-1} _tabs={threeTabs}>
							<p slot="tab-0">Contents of Tab 1</p>
							<p slot="tab-1">Contents of Tab 2</p>
							<p slot="tab-2">Contents of Tab 3</p>
						</KolTabs>
					</SampleBlock>
					<SampleBlock id="shrinking-list">
						<KolTabs _label="Tabs that shrink" _selected={3} _tabs={shrunkTabs}>
							{shrunkTabs.map((_tab, index) => (
								<p key={index} slot={`tab-${index}`}>
									Contents of Tab {index + 1}
								</p>
							))}
						</KolTabs>
					</SampleBlock>
					<KolButton
						_label="Shrink to two tabs"
						_on={{
							onClick: () => {
								setShrunkTabs(twoTabs);
							},
						}}
					/>
					<p>After shrinking, the selection clamps to &quot;Beta&quot; (the last valid tab) — it does not wrap to &quot;Alpha&quot;.</p>
				</div>
			</div>
		</>
	);
};
