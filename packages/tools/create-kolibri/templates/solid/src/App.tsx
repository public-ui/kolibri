import type { Component } from 'solid-js';

import { ContactForm } from './showcase/ContactForm';
import { Features } from './showcase/Features';
import { Footer } from './showcase/Footer';
import { Header } from './showcase/Header';
import { Hero } from './showcase/Hero';
import { Metrics } from './showcase/Metrics';

/**
 * The showcase page: identical content in every template, only the framework binding
 * differs. The shared model and stylesheet under `src/shared` keep every template in sync.
 */
export const App: Component = () => (
	<>
		<Header />
		<main>
			<div class="app-container">
				<Hero />
			</div>
			<Metrics />
			<Features />
			<ContactForm />
		</main>
		<Footer />
	</>
);
