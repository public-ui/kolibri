import { KolButton, KolInputCheckbox } from '@public-ui/react';
import { useState } from 'react';

import { applyColorScheme, getInitialColorScheme } from '../shared/model';

export const Hero = () => {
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
				{
					'Accessible web components as native elements: 16 fields, client-side validation against a Zod schema and an accessible confirmation dialog — props, events and bindings work like with plain HTML.'
				}
			</p>
			<div className="app-hero-actions">
				<KolButton
					_label="Go to the form"
					_on={{
						onClick: () => document.querySelector('#form')?.scrollIntoView({ behavior: 'smooth' }),
					}}
					_variant="primary"
				/>
				<code className="app-hero-chip">{'npm create kolibri@latest -- --template react-hook-form'}</code>
			</div>
		</section>
	);
};
