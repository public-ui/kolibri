import type { FC } from 'react';
import React from 'react';

import { KolTabs } from '@public-ui/react-v19';
import { SampleBlock } from '../SampleBlock';
import { SampleDescription } from '../SampleDescription';

const logSelect = (_event: Event, index: number): void => console.log('select', index);

const tabsDisabledFirst = [{ _disabled: true, _label: 'Alpha (disabled)' }, { _label: 'Beta' }, { _label: 'Gamma' }];
const tabsDisabledLast = [{ _label: 'Alpha' }, { _label: 'Beta' }, { _disabled: true, _label: 'Gamma (disabled)' }];
const threeTabs = [{ _label: 'Alpha' }, { _label: 'Beta' }, { _label: 'Gamma' }];

export const TabsDisabled: FC = () => (
	<>
		<SampleDescription>
			<p>
				Keyboard rotation skips disabled tabs and wraps at the list bounds; a set <code>_selected</code> clamps into the list instead of wrapping. The console
				logs every <code>select</code> event with its index — the disabled tab never receives one.
			</p>
		</SampleDescription>

		<SampleBlock id="disabled-first">
			<KolTabs _label="Tabs with disabled first tab" _on={{ onSelect: logSelect }} _selected={1} _tabs={tabsDisabledFirst}>
				<p slot="tab-1">Contents of Tab 2</p>
				<p slot="tab-2">Contents of Tab 3</p>
			</KolTabs>
		</SampleBlock>
		<p>Click &quot;Beta&quot;, then press ArrowLeft — the selection rotates to &quot;Gamma&quot;.</p>

		<SampleBlock id="disabled-last">
			<KolTabs _label="Tabs with disabled last tab" _on={{ onSelect: logSelect }} _selected={1} _tabs={tabsDisabledLast}>
				<p slot="tab-0">Contents of Tab 1</p>
				<p slot="tab-1">Contents of Tab 2</p>
			</KolTabs>
		</SampleBlock>
		<p>Click &quot;Beta&quot;, then press ArrowRight — the selection rotates to &quot;Alpha&quot;.</p>

		<SampleBlock id="selected-beyond-list">
			<KolTabs _label="Tabs with _selected 5" _selected={5} _tabs={threeTabs}>
				<p slot="tab-0">Contents of Tab 1</p>
				<p slot="tab-1">Contents of Tab 2</p>
				<p slot="tab-2">Contents of Tab 3</p>
			</KolTabs>
		</SampleBlock>
		<p>
			A set <code>_selected</code> of 5 shows &quot;Gamma&quot; — it clamps to the last tab instead of wrapping to the first.
		</p>
	</>
);
