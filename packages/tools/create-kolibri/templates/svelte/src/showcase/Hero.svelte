<script lang="ts">
	import { KolBadge, KolButton, KolInputCheckbox } from '@public-ui/svelte';
	import { applyColorScheme, getInitialColorScheme } from '../shared/model';

	let dark = $state<boolean>(getInitialColorScheme() === 'dark');

	const switchDark = (event: Event, value: unknown) => {
		dark = value === true;
		applyColorScheme(dark ? 'dark' : 'light');
	};
</script>

<section class="app-hero">
	<div class="app-hero-badges">
		{#each ['KoliBri 5', '14 templates', 'WCAG 2.2 + BITV 2.0'] as badge (badge)}
			<span class="app-hero-badge">{badge}</span>
		{/each}
	</div>
	<label class="app-hero-switch" id="dark-switch">
		<KolInputCheckbox _checked={dark} _label="Dark mode" _on={{ onChange: switchDark }} _variant="switch" />
	</label>
	<h1 class="app-hero-title">
		{'KoliBri '}
		<span class="app-hero-heart-mark">{'♥'}</span>
		{' your framework.'}
	</h1>
	<p>
		{'Accessible web components as native elements: 16 fields, client-side validation and an accessible confirmation dialog — props, events and bindings work like with plain HTML.'}
	</p>
	<div class="app-hero-actions">
		<KolButton _icons="kolicon-chevron-down" _label="Go to the form" _on={{ onClick: () => document.querySelector('#form')?.scrollIntoView({ behavior: 'smooth' }) }} _variant="primary" />
		<code class="app-hero-chip">{'npm create kolibri@latest -- --template svelte'}</code>
	</div>
</section>
