import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';
import { DEFAULT } from '@public-ui/theme-default';

import { bootstrapApplication } from '@angular/platform-browser';

import { AppComponent } from './app/app.component';

void register(DEFAULT, defineCustomElements, { reflectInputValues: true })
	.then(() => bootstrapApplication(AppComponent))
	.catch(console.error);
