import type { FC } from 'react';
import { useState } from 'react';

import { KolButton, KolInputCheckbox } from '@public-ui/react';

import { applyColorScheme, FIELD_COUNT, getInitialColorScheme } from '../shared/model';

export const Hero: FC = () => {
	const [dark, setDark] = useState<boolean>(() => getInitialColorScheme() === 'dark');

	const switchDark = (event: Event, value: unknown) => {
		applyColorScheme(value === true ? 'dark' : 'light');
		setDark(value === true);
	};

	return (
		<section className="app-hero">
			<div className="app-hero-badges">
				<span className="app-hero-badge">{'KoliBri 5'}</span>
				<span className="app-hero-badge">{'14 templates'}</span>
				<span className="app-hero-badge">{'WCAG 2.2 + BITV 2.0'}</span>
			</div>
			<label className="app-hero-switch">
				<KolInputCheckbox id="dark-switch" _checked={dark} _label="Dark mode" _on={{ onChange: switchDark }} _variant="switch" />
			</label>
			<h1 className="app-hero-title">
				{'KoliBri '}
				<span className="app-hero-heart-mark">{'♥'}</span>
				{' your framework.'}
			</h1>
			<p>
				{`This app is a starting point built with KoliBri — ${FIELD_COUNT} fields, server-rendered markup, client-side validation and an accessible confirmation dialog.`}
			</p>
			<div className="app-hero-actions">
				<KolButton
					_label="Go to the form"
					_on={{
						onClick: () => document.querySelector('#form')?.scrollIntoView({ behavior: 'smooth' }),
					}}
					_variant="primary"
				/>
				<code className="app-hero-chip">{'npm create kolibri@latest -- --template react-router'}</code>
			</div>
		</section>
	);
};
