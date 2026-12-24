<script lang="ts">
	import { KolButton, KolKolibri, KolLink } from '@public-ui/svelte';
	import { applyColorScheme, getInitialColorScheme } from '../shared/model';

	let scheme = $state<'dark' | 'light'>(getInitialColorScheme());

	const switchScheme = () => {
		const next = scheme === 'dark' ? 'light' : 'dark';
		applyColorScheme(next);
		scheme = next;
	};
</script>

<header class="app-header">
	<div class="app-container app-header-inner">
		<a class="app-brand" href="./">
			<KolKolibri _labeled={false} />
			{'KoliBri'}
		</a>
		<nav class="app-header-nav">
			<KolLink _href="#features" _label="Features" />
			<KolLink _href="#form" _label="Contact form" />
			<KolButton _label="Switch color scheme" _on={{ onClick: switchScheme }} _variant="ghost" />
		</nav>
	</div>
</header>
