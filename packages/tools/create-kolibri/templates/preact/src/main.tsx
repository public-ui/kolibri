import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';
import { DEFAULT } from '@public-ui/theme-default';

import { render } from 'preact';

import { App } from './App';
import './shared/showcase.css';

void register(DEFAULT, defineCustomElements, { reflectInputValues: true }).then(() => {
	const rootElement = document.querySelector<HTMLDivElement>('div#app');
	if (rootElement) {
		render(<App />, rootElement);
	}
});
