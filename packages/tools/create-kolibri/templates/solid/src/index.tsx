import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';
import { DEFAULT } from '@public-ui/theme-default';

import { render } from 'solid-js/web';

import { App } from './App';
import './shared/showcase.css';

void register(DEFAULT, defineCustomElements, { reflectInputValues: true }).then(() => {
	const root = document.querySelector<HTMLDivElement>('div#app');
	if (root) {
		render(() => <App />, root);
	}
});
