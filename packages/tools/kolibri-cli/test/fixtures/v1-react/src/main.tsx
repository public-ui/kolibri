import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/dist/loader';
import { DEFAULT, ECL_EC } from '@public-ui/themes';

import { Content } from './Content';
import { Form } from './Form';
import { Navigation } from './Navigation';
import { Persons } from './Persons';

void register([DEFAULT, ECL_EC], defineCustomElements, { theme: { detect: 'auto' } }).then(() => {
	createRoot(document.querySelector('#app') as HTMLElement).render(
		<StrictMode>
			<Navigation />
			<Content />
			<Form />
			<Persons />
		</StrictMode>,
	);
});
