import { KolIcon } from '@public-ui/solid';
import { For, type Component } from 'solid-js';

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

export const Features: Component = () => (
	<section class="app-section app-container" id="features">
		<h2 class="app-section-title">{'What KoliBri brings with it'}</h2>
		<div class="app-features">
			<For each={FEATURES}>
				{(feature) => (
					<article class="app-feature">
						<KolIcon _icons={feature.icon} _label={`${feature.title} icon`} class="app-feature-icon" />
						<h3>{feature.title}</h3>
						<p>{feature.description}</p>
					</article>
				)}
			</For>
		</div>
	</section>
);
