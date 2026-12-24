<template>
	<div class="app-metrics app-container">
		<div v-for="metric in METRICS" :key="metric.label" class="app-metric">
			<span class="app-metric-value">{{ metric.value }}</span>
			<span class="app-metric-label">{{ metric.label }}</span>
		</div>
	</div>
</template>

<script setup lang="ts">
const METRICS = [
	{ label: 'Accessible components', value: '68' },
	{ label: 'Standards covered', value: 'WCAG 2.2 AA' },
	{ label: 'German regulation', value: 'BITV 2.0' },
	{ label: 'Color schemes', value: '2' },
];
</script>
