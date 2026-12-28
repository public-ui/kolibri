import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';
import { DEFAULT } from '@public-ui/theme-default';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App';
import './shared/showcase.css';

void register(DEFAULT, defineCustomElements, { reflectInputValues: true }).then(() => {
	const rootElement = document.querySelector<HTMLDivElement>('div#app');
	if (rootElement) {
		createRoot(rootElement).render(
			<StrictMode>
				<App />
			</StrictMode>,
		);
	}
});
