import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';
import { DEFAULT } from '@public-ui/theme-default';

import { createApp } from 'vue';

import App from './App.vue';
import './shared/showcase.css';

void register(DEFAULT, defineCustomElements, { reflectInputValues: true }).then(() => {
	createApp(App).mount('#app');
});
