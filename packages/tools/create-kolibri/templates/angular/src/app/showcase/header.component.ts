import { CUSTOM_ELEMENTS_SCHEMA, Component, signal } from '@angular/core';

import { applyColorScheme, getInitialColorScheme } from '../../shared/model';

@Component({
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
	selector: 'app-showcase-header',
	template: `
		<header class="app-header">
			<div class="app-container app-header-inner">
				<a class="app-brand" href="./">
					<kol-kolibri _labeled="false"></kol-kolibri>
					{{ 'KoliBri' }}
				</a>
				<nav class="app-header-nav">
					<kol-link _href="#features" _label="Features"></kol-link>
					<kol-link _href="#form" _label="Contact form"></kol-link>
					<kol-button _label="Switch color scheme" [_on]="toggleHandler" _variant="ghost"></kol-button>
				</nav>
			</div>
		</header>
	`,
})
export class HeaderComponent {
	protected readonly scheme = signal<'dark' | 'light'>(getInitialColorScheme());

	protected readonly toggleHandler = {
		onClick: () => {
			const next = document.documentElement.style.colorScheme === 'dark' ? ('light' as const) : ('dark' as const);
			applyColorScheme(next);
			this.scheme.set(next);
		},
	};
}
