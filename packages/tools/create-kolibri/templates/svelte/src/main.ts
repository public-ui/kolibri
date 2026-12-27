import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';
import { DEFAULT } from '@public-ui/theme-default';

import { mount } from 'svelte';

import App from './App.svelte';
import './shared/showcase.css';

void register(DEFAULT, defineCustomElements, { reflectInputValues: true }).then(() => {
	const target = document.querySelector<HTMLDivElement>('div#app');
	if (target) {
		mount(App, { target });
	}
});
