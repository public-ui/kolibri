import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';

const FEATURES = [
	{
		description: 'Every component ships WCAG 2.2 and BITV 2.0 compliant markup, keyboard support and ARIA wiring out of the box.',
		icon: 'kolicon-check',
		title: 'Accessible by default',
	},
	{
		description: 'A full light and dark palette comes with the default theme, switched by one property and rendered with light-dark().',
		icon: 'kolicon-settings',
		title: 'Themeable to the core',
	},
	{
		description: 'Web components work everywhere: React, Vue, Angular, Astro or plain HTML — this app exists in every flavor.',
		icon: 'kolicon-link',
		title: 'Framework agnostic',
	},
	{
		description: 'Client-side validation with an accessible error list and a confirmation dialog, ready to copy into real projects.',
		icon: 'kolicon-alert-success',
		title: 'Forms done right',
	},
];

@Component({
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
	selector: 'app-showcase-features',
	template: `
		<section id="features" class="app-section app-container">
			<h2 class="app-section-title">{{ 'What KoliBri brings with it' }}</h2>
			<div class="app-features">
				@for (feature of FEATURES; track feature.title) {
					<article class="app-feature">
						<kol-icon [_icons]="feature.icon" [_label]="feature.title + ' icon'" class="app-feature-icon"></kol-icon>
						<h3>{{ feature.title }}</h3>
						<p>{{ feature.description }}</p>
					</article>
				}
			</div>
		</section>
	`,
})
export class FeaturesComponent {
	protected readonly FEATURES = FEATURES;
}
