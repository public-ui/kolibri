<script lang="ts">
	import ContactForm from './showcase/ContactForm.svelte';
	import Features from './showcase/Features.svelte';
	import Footer from './showcase/Footer.svelte';
	import Header from './showcase/Header.svelte';
	import Hero from './showcase/Hero.svelte';
	import Metrics from './showcase/Metrics.svelte';
</script>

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
