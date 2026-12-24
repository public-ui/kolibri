<template>
	<section class="app-hero">
		<h1 class="app-hero-title">{{ 'Accessible forms without the busywork.' }}</h1>
		<p>{{ intro }}</p>
		<div class="app-hero-actions">
			<KolButton _icons="kolicon-chevron-down" _label="Open the contact form" :_on="{ onClick: scrollToForm }" _variant="primary" />
			<KolLinkButton _href="https://public-ui.github.io" _icons="kolicon-link-external" _label="Read the documentation" _target="_blank" _variant="secondary" />
		</div>
	</section>
</template>

<script setup lang="ts">
import { KolButton, KolLinkButton } from '@public-ui/vue';

import { FIELD_COUNT } from '../shared/model';

const intro = `This app is a starting point built with KoliBri — ${FIELD_COUNT} fields, client-side validation and an accessible confirmation dialog, in your framework of choice.`;

const scrollToForm = () => document.querySelector('#form')?.scrollIntoView({ behavior: 'smooth' });
</script>
