import type { FC } from 'react';

import { ClientOnly } from '../client-only';
import { ContactFormSection } from '../showcase/contact-form-section';
import { Features } from '../showcase/features';
import { Footer } from '../showcase/footer';
import { Header } from '../showcase/header';
import { Hero } from '../showcase/hero';
import { Metrics } from '../showcase/metrics';

const Home: FC = () => (
	<>
		<Header />
		<main>
			<div className="app-container">
				<Hero />
			</div>
			<Metrics />
			<Features />
			<ClientOnly>
				<ContactFormSection />
			</ClientOnly>
		</main>
		<Footer />
	</>
);

export default Home;
