import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';

import { FIELD_COUNT } from '../../shared/model';

@Component({
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
	selector: 'app-showcase-hero',
	template: `
		<section class="app-hero">
			<h1 class="app-hero-title">{{ 'Accessible forms without the busywork.' }}</h1>
			<p>{{ intro }}</p>
			<div class="app-hero-actions">
				<kol-button _icons="kolicon-chevron-down" _label="Open the contact form" [_on]="scrollToFormHandler" _variant="primary"></kol-button>
				<kol-link-button
					_href="https://public-ui.github.io"
					_icons="kolicon-link-external"
					_label="Read the documentation"
					_target="_blank"
					_variant="secondary"
				></kol-link-button>
			</div>
		</section>
	`,
})
export class HeroComponent {
	protected readonly intro = `This app is a starting point built with KoliBri — ${FIELD_COUNT} fields, client-side validation and an accessible confirmation dialog, in your framework of choice.`;

	protected readonly scrollToFormHandler = {
		onClick: () => document.querySelector('#form')?.scrollIntoView({ behavior: 'smooth' }),
	};
}
