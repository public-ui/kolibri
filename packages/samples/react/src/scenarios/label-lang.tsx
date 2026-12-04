import React from 'react';

import {
	KolAccordion,
	KolAlert,
	KolBadge,
	KolBreadcrumb,
	KolButton,
	KolButtonLink,
	KolCard,
	KolDetails,
	KolHeading,
	KolInputCheckbox,
	KolInputText,
	KolLink,
	KolLinkButton,
	KolMeter,
	KolNav,
	KolPopoverButton,
	KolProgress,
	KolQuote,
	KolTableStateful,
	KolTabs,
	KolToolbar,
	KolTree,
	KolTreeItem,
} from '@public-ui/react-v19';
import { SampleBlock } from '../components/SampleBlock';
import { SampleDescription } from '../components/SampleDescription';

import type { KoliBriTableHeaders } from '@public-ui/components';
import type { FC } from 'react';

export const LabelLang: FC = () => {
	const defaultLabel = (component: string) => [
		{ text: 'Bezeichnung für ', lang: 'de' },
		{ text: 'Component ', lang: 'en' },
		{ text: component, lang: 'en' },
		{ text: ' mit unterschiedlichen Sprachauszeichnungen' },
	];

	const navLinks = [
		{
			_label: defaultLabel('Link '),
			_href: '#/',
		},
		{
			_label: defaultLabel('Link '),
			_href: '#/',
		},
	];

	const tabs = [
		{
			_label: defaultLabel('Tab '),
		},
		{
			_label: 'Second Tab',
		},
	];

	const HEADER: KoliBriTableHeaders = {
		horizontal: [[{ label: 'ID', key: 'id', width: 160 }]],
	};

	return (
		<>
			<SampleDescription>
				<p>Label can use additional language attributes for screenreaders.</p>
			</SampleDescription>

			<div className="grid gap-4">
				<SampleBlock id="label-lang-accordion">
					<KolAccordion _label={defaultLabel('Accordion ')}>
						<p>Contents Accordion</p>
					</KolAccordion>
				</SampleBlock>
				<SampleBlock id="label-lang-alert">
					<KolAlert _label={defaultLabel('Alert ')}>This is the text of the alert.</KolAlert>
				</SampleBlock>
				<SampleBlock id="label-lang-badge">
					<KolBadge _label={defaultLabel('Badge ')}></KolBadge>
				</SampleBlock>
				<SampleBlock id="label-lang-breadcrumb">
					<KolBreadcrumb _label="Breadcrumb" _links={navLinks} />
				</SampleBlock>
				<SampleBlock id="label-lang-button">
					<KolButton _label={defaultLabel('Button ')} />
				</SampleBlock>
				<SampleBlock id="label-lang-button-link">
					<KolButtonLink _label={defaultLabel('ButtonLink ')} />
				</SampleBlock>
				<SampleBlock id="label-lang-card">
					<KolCard _label={defaultLabel('Card ')}>Inhaltsbereich</KolCard>
				</SampleBlock>
				<SampleBlock id="label-lang-details">
					<KolDetails _label={defaultLabel('Details ')}>
						<p>Contents Details</p>
					</KolDetails>
				</SampleBlock>
				<SampleBlock id="label-lang-heading">
					<KolHeading _label={defaultLabel('Heading ')} _level={1} />
				</SampleBlock>
				<SampleBlock id="label-lang-checkbox">
					<KolInputCheckbox _label={defaultLabel('Checkbox')} />
				</SampleBlock>
				<SampleBlock id="label-lang-input">
					<KolInputText _label={defaultLabel('Input ')} />
				</SampleBlock>
				<SampleBlock id="label-lang-link">
					<KolLink _label={defaultLabel('Link ')} _href="" />
				</SampleBlock>
				<SampleBlock id="label-lang-link-button">
					<KolLinkButton _label={defaultLabel('LinkButton ')} _href="" />
				</SampleBlock>
				<SampleBlock id="label-lang-meter">
					<KolMeter _label={defaultLabel('Meter ')} _max={1024} _min={0} _unit="MB" _value={512} />
				</SampleBlock>
				<SampleBlock id="label-lang-nav">
					<KolNav _label="Navi" _links={navLinks} />
				</SampleBlock>
				<SampleBlock id="label-lang-popover">
					<KolPopoverButton _label={defaultLabel('Popover ')}>Text</KolPopoverButton>
				</SampleBlock>
				<SampleBlock id="label-lang-progress">
					<KolProgress _label={defaultLabel('Progress ')} _max={100} _value={45} _variant="bar" />
				</SampleBlock>
				<SampleBlock id="label-lang-quote">
					<KolQuote _href="https://public-ui.github.io/docs" _label={defaultLabel('Quote ')} _quote="Quote." _variant="inline" />
				</SampleBlock>
				<SampleBlock id="label-lang-table">
					<KolTableStateful _label={defaultLabel('Table ')} _data={[]} _headers={HEADER}></KolTableStateful>
				</SampleBlock>
				<SampleBlock id="label-lang-tabs">
					<KolTabs _tabs={tabs} _label="Regular tabs"></KolTabs>
				</SampleBlock>
				<SampleBlock id="label-lang-toolbar">
					<KolToolbar
						_label="Toolbar"
						_items={[
							{
								type: 'button',
								_label: defaultLabel('Button '),
							},
							{
								type: 'link',
								_label: defaultLabel('Link '),
								_href: '#',
							},
						]}
					></KolToolbar>
				</SampleBlock>
				<SampleBlock id="label-lang-tree">
					<KolTree _label="Tree">
						<KolTreeItem _label={defaultLabel('TreeItem ')} _href="#/" />
					</KolTree>
				</SampleBlock>
			</div>
		</>
	);
};
