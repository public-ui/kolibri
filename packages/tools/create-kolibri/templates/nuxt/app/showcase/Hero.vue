<template>
	<section class="app-hero">
		<div class="app-hero-badges">
			<span class="app-hero-badge">{{ 'KoliBri 5' }}</span>
			<span class="app-hero-badge">{{ '14 templates' }}</span>
			<span class="app-hero-badge">{{ 'WCAG 2.2 + BITV 2.0' }}</span>
		</div>
		<label class="app-hero-switch">
			<KolInputCheckbox id="dark-switch" :_checked="dark" _label="Dark mode" :_on="{ onChange: switchDark }" _variant="switch" />
		</label>
		<h1 class="app-hero-title">
			{{ 'KoliBri ' }}
			<span class="app-hero-heart-mark">{{ '♥' }}</span>
			{{ ' your framework.' }}
		</h1>
		<p>{{ intro }}</p>
		<div class="app-hero-actions">
			<KolButton _icons="kolicon-chevron-down" _label="Go to the form" :_on="{ onClick: scrollToForm }" _variant="primary" />
			<code class="app-hero-chip">{{ 'npm create kolibri@latest -- --template vue' }}</code>
		</div>
	</section>
</template>

<script setup lang="ts">
import { KolButton, KolInputCheckbox } from '@public-ui/vue';
import { ref } from 'vue';

import { applyColorScheme, getInitialColorScheme } from '../shared/model';

const intro =
	'Accessible web components as native elements: 16 fields, client-side validation and an accessible confirmation dialog — props, events and bindings work like with plain HTML.';

const dark = ref<boolean>(getInitialColorScheme() === 'dark');

const switchDark = (event: unknown, value: boolean) => {
	applyColorScheme(value === true ? 'dark' : 'light');
	dark.value = value === true;
};

const scrollToForm = () => document.querySelector('#form')?.scrollIntoView({ behavior: 'smooth' });
</script>
