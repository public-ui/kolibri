import { KolButton, KolKolibri, KolLink } from '@public-ui/solid';
import { createSignal, type Component } from 'solid-js';

import { applyColorScheme, getInitialColorScheme } from '../shared/model';

export const Header: Component = () => {
	const [scheme, setScheme] = createSignal<'dark' | 'light'>(getInitialColorScheme());

	const switchScheme = () => {
		const next = scheme() === 'dark' ? 'light' : 'dark';
		applyColorScheme(next);
		setScheme(next);
	};

	return (
		<header class="app-header">
			<div class="app-container app-header-inner">
				<a class="app-brand" href="./">
					<KolKolibri _labeled={false} />
					{'KoliBri'}
				</a>
				<nav class="app-header-nav">
					<KolLink _href="#features" _label="Features" />
					<KolLink _href="#form" _label="Contact form" />
					<KolButton _label="Switch color scheme" _on={{ onClick: switchScheme }} _variant="ghost" />
				</nav>
			</div>
		</header>
	);
};
