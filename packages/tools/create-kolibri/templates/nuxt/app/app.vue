<template>
	<Header />
	<main>
		<div class="app-container">
			<Hero />
		</div>
		<Metrics />
		<Features />
		<ClientOnly>
			<ContactForm />
		</ClientOnly>
	</main>
	<Footer />
</template>

<script setup lang="ts">
import ContactForm from './showcase/ContactForm.vue';
import Features from './showcase/Features.vue';
import Footer from './showcase/Footer.vue';
import Header from './showcase/Header.vue';
import Hero from './showcase/Hero.vue';
import Metrics from './showcase/Metrics.vue';

import './shared/showcase.css';
</script>
