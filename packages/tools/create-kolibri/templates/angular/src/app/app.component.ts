import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';

import { ContactFormComponent } from './showcase/contact-form.component';
import { FeaturesComponent } from './showcase/features.component';
import { FooterComponent } from './showcase/footer.component';
import { HeaderComponent } from './showcase/header.component';
import { HeroComponent } from './showcase/hero.component';
import { MetricsComponent } from './showcase/metrics.component';

@Component({
	imports: [ContactFormComponent, FeaturesComponent, FooterComponent, HeaderComponent, HeroComponent, MetricsComponent],
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
	selector: 'app-root',
	templateUrl: './app.component.html',
})
export class AppComponent {}
