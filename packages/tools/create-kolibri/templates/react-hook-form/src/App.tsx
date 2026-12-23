import type { FC } from 'react';

import { ContactFormSection } from './showcase/contact-form-section';
import { Features } from './showcase/features';
import { Footer } from './showcase/footer';
import { Header } from './showcase/header';
import { Hero } from './showcase/hero';
import { Metrics } from './showcase/metrics';

/**
 * The showcase page: identical content in every template, only the framework binding
 * differs. The shared model and stylesheet under `src/shared` keep every template in sync.
 */
export const App: FC = () => (
	<>
		<Header />
		<main>
			<div className="app-container">
				<Hero />
			</div>
			<Metrics />
			<Features />
			<ContactFormSection />
		</main>
		<Footer />
	</>
);
