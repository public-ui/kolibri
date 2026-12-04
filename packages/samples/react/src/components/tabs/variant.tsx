import type { FC } from 'react';
import React from 'react';

import { KolTabs } from '@public-ui/react-v19';
import { longTextString } from '../../shares/longTextString';
import { SampleBlock } from '../SampleBlock';
import { SampleDescription } from '../SampleDescription';

const tabs = [
	{
		_label: 'First tab',
		_on: {
			onSelect: (event: Event) => {
				console.log('First tab selected', event);
			},
		},
	},
	{
		_label: 'Second Tab',
	},
	{
		_disabled: true,
		_label: 'Disabled Tab',
	},
	{
		_label: 'Last tab',
	},
];

export const TabsVariant: FC = () => (
	<>
		<SampleDescription>
			<p>KolTabs renders tab captions and their associated content. This sample shows tab captions with and without icons and disabled tabs.</p>
		</SampleDescription>

		<SampleBlock id="sticky-top">
			<KolTabs _tabs={tabs} _label="Sticky tabs" _variant={'sticky'}>
				<div slot="tab-0">{longTextString}</div>
				<div slot="tab-1">{longTextString}</div>
				<div slot="tab-2">{longTextString}</div>
				<div slot="tab-3">{longTextString}</div>
			</KolTabs>
		</SampleBlock>

		<SampleBlock id="sticky-right">
			<KolTabs _tabs={tabs} _label="Sticky tabs" _variant={'sticky'} _align="right">
				<div slot="tab-0">{longTextString}</div>
				<div slot="tab-1">{longTextString}</div>
				<div slot="tab-2">{longTextString}</div>
				<div slot="tab-3">{longTextString}</div>
			</KolTabs>
		</SampleBlock>

		<SampleBlock id="sticky-bottom">
			<KolTabs _tabs={tabs} _label="Sticky tabs bottom" _variant={'sticky'} _align="bottom">
				<div slot="tab-0">{longTextString}</div>
				<div slot="tab-1">{longTextString}</div>
				<div slot="tab-2">{longTextString}</div>
				<div slot="tab-3">{longTextString}</div>
			</KolTabs>
		</SampleBlock>
	</>
);
