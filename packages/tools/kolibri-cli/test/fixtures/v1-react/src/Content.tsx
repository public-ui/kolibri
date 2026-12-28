import React, { FC } from 'react';

import { KolAbbr, KolAccordion, KolAlert, KolBadge, KolButton, KolCard, KolDetails, KolHeading, KolIcon, KolProgress, KolTabs } from '@public-ui/react';

const TABS = [{ _label: 'First tab', _icons: 'codicon codicon-pie-chart' }, { _label: 'Second tab' }];

export const Content: FC = () => (
	<>
		<KolHeading _label="Content" _level={1} />
		<KolAlert _heading="Note" _type="info" _variant="card">
			Read the <KolAbbr _title="for example">e.g.</KolAbbr> list.
		</KolAlert>
		<KolAccordion _heading="Accordion" _level={2} _open>
			<div slot="content">Content of the accordion</div>
		</KolAccordion>
		<KolCard _heading="Card" _level={2}>
			<div slot="content">Content of the card</div>
		</KolCard>
		<KolDetails _summary="Details">Content of the details</KolDetails>
		<KolBadge _label="New" _icon="codicon codicon-star" />
		<KolIcon _ariaLabel="Home" _icon="codicon codicon-home" />
		<KolProgress _label="Progress" _max={100} _type="bar" _value={40} />
		<KolButton _label="Delete" _icon="codicon codicon-trash" _iconOnly _on={{ onClick: () => console.log('delete') }} _variant="danger" />
		<KolTabs _ariaLabel="Tabs" _tabs={TABS}>
			<div slot="tab-0">First content</div>
			<div slot="tab-1">Second content</div>
		</KolTabs>
	</>
);
