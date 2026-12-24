import type { FC } from 'react';

import { KolButton, KolLinkButton } from '@public-ui/react';

import { FIELD_COUNT } from '../shared/model';

export const Hero: FC = () => (
	<section className="app-hero">
		<h1 className="app-hero-title">{'Accessible forms without the busywork.'}</h1>
		<p>
			{`This app is a starting point built with KoliBri — ${FIELD_COUNT} fields, client-side validation and an accessible confirmation dialog, in your framework of choice.`}
		</p>
		<div className="app-hero-actions">
			<KolButton
				_icons="kolicon-chevron-down"
				_label="Open the contact form"
				_on={{
					onClick: () => document.querySelector('#form')?.scrollIntoView({ behavior: 'smooth' }),
				}}
				_variant="primary"
			/>
			<KolLinkButton _href="https://public-ui.github.io" _icons="kolicon-link-external" _label="Read the documentation" _target="_blank" _variant="secondary" />
		</div>
	</section>
);
