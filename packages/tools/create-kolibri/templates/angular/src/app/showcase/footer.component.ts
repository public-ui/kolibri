import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';

@Component({
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
	selector: 'app-showcase-footer',
	template: `
		<footer class="app-footer">
			<div class="app-container app-footer-inner">
				<kol-link _href="https://public-ui.github.io" _label="Documentation" _target="_blank"></kol-link>
				<span>{{ 'Built with KoliBri — the accessible HTML standard.' }}</span>
				<kol-link _href="https://github.com/public-ui/kolibri" _label="Source code" _target="_blank"></kol-link>
			</div>
		</footer>
	`,
})
export class FooterComponent {}
