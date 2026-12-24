import { CUSTOM_ELEMENTS_SCHEMA, Component, signal } from '@angular/core';

import { applyColorScheme, getInitialColorScheme } from '../../shared/model';

@Component({
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
	selector: 'app-showcase-hero',
	template: `
		<section class="app-hero">
			<div class="app-hero-badges">
				<span class="app-hero-badge">{{ 'KoliBri 5' }}</span>
				<span class="app-hero-badge">{{ '14 templates' }}</span>
				<span class="app-hero-badge">{{ 'WCAG 2.2 + BITV 2.0' }}</span>
			</div>
			<label class="app-hero-switch">
				<kol-input-checkbox id="dark-switch" _label="Dark mode" [_checked]="dark()" [_on]="switchHandler" _variant="switch"></kol-input-checkbox>
			</label>
			<h1 class="app-hero-title">{{ 'KoliBri ♥ your framework.' }}</h1>
			<p>{{ intro }}</p>
			<div class="app-hero-actions">
				<kol-button _icons="kolicon-chevron-down" _label="Go to the form" [_on]="scrollToFormHandler" _variant="primary"></kol-button>
				<code class="app-hero-chip">{{ 'npm create kolibri@latest -- --template angular' }}</code>
			</div>
		</section>
	`,
})
export class HeroComponent {
	protected readonly dark = signal<boolean>(getInitialColorScheme() === 'dark');
	protected readonly intro =
		'Accessible web components as native elements: 16 fields, client-side validation and an accessible confirmation dialog, in your framework of choice.';

	protected readonly switchHandler = {
		onChange: (_event: unknown, value: boolean) => {
			applyColorScheme(value ? 'dark' : 'light');
			this.dark.set(value);
		},
	};

	protected readonly scrollToFormHandler = {
		onClick: () => document.querySelector('#form')?.scrollIntoView({ behavior: 'smooth' }),
	};
}
