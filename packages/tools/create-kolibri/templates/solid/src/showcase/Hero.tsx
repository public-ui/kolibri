import { KolButton, KolInputCheckbox } from '@public-ui/solid';
import { createSignal } from 'solid-js';

import { applyColorScheme, getInitialColorScheme } from '../shared/model';

export const Hero = () => {
	const [dark, setDark] = createSignal<boolean>(getInitialColorScheme() === 'dark');

	const switchDark = (event: Event, value: unknown) => {
		applyColorScheme(value === true ? 'dark' : 'light');
		setDark(value === true);
	};

	return (
		<section class="app-hero">
			<div class="app-hero-badges">
				<span class="app-hero-badge">{'KoliBri 5'}</span>
				<span class="app-hero-badge">{'14 templates'}</span>
				<span class="app-hero-badge">{'WCAG 2.2 + BITV 2.0'}</span>
			</div>
			<label class="app-hero-switch">
				<KolInputCheckbox id="dark-switch" _checked={dark()} _label="Dark mode" _on={{ onChange: switchDark }} _variant="switch" />
			</label>
			<h1 class="app-hero-title">
				{'KoliBri '}
				<span class="app-hero-heart-mark">{'♥'}</span>
				{' your framework.'}
			</h1>
			<p>
				{
					'Accessible web components as native elements: 16 fields, client-side validation and an accessible confirmation dialog — props, events and bindings work like with plain HTML.'
				}
			</p>
			<div class="app-hero-actions">
				<KolButton
					_label="Go to the form"
					_on={{
						onClick: () => document.querySelector('#form')?.scrollIntoView({ behavior: 'smooth' }),
					}}
					_variant="primary"
				/>
				<code class="app-hero-chip">{'npm create kolibri@latest -- --template solid'}</code>
			</div>
		</section>
	);
};
