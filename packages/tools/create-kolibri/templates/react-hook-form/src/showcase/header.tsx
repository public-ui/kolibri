import type { FC } from 'react';
import { useState } from 'react';

import { KolButton, KolKolibri, KolLink } from '@public-ui/react';

import { applyColorScheme, getInitialColorScheme } from '../shared/model';

export const Header: FC = () => {
	const [scheme, setScheme] = useState<'dark' | 'light'>(() => getInitialColorScheme());

	const switchScheme = () => {
		const next = scheme === 'dark' ? 'light' : 'dark';
		applyColorScheme(next);
		setScheme(next);
	};

	return (
		<header className="app-header">
			<div className="app-container app-header-inner">
				<a className="app-brand" href="./">
					<KolKolibri _labeled={false} />
					{'KoliBri'}
				</a>
				<nav className="app-header-nav">
					<KolLink _href="#features" _label="Features" />
					<KolLink _href="#form" _label="Contact form" />
					<KolButton _label="Switch color scheme" _on={{ onClick: switchScheme }} _variant="ghost" />
				</nav>
			</div>
		</header>
	);
};
