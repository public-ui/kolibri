/* The icon font of the components ships with @public-ui/components; one CSS import at document level is the whole integration. */
import '@public-ui/components/assets/kolicons/style.css';
/* The page follows the operating system: light-dark() in the theme resolves against this color-scheme. */
import '@public-ui/theme-default/color-scheme.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { bootstrap } from '@public-ui/components';
import { DEFAULT } from '@public-ui/theme-default';

import { App } from './App';
import './style.css';

void (async () => {
	try {
		await bootstrap([DEFAULT], [], {
			environment: import.meta.env.DEV ? 'development' : 'production',
			translation: {
				name: 'en',
			},
		});
	} catch (error) {
		console.warn('Theme registration failed:', error);
	}

	createRoot(document.getElementById('app')!).render(
		<StrictMode>
			<App />
		</StrictMode>,
	);
})();
