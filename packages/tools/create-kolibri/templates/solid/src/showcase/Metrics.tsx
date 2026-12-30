import { For, type Component } from 'solid-js';

const METRICS = [
	{ label: 'Accessible components', value: '68' },
	{ label: 'Standards covered', value: 'WCAG 2.2 AA' },
	{ label: 'German regulation', value: 'BITV 2.0' },
	{ label: 'Color schemes', value: '2' },
];

export const Metrics: Component = () => (
	<div class="app-metrics app-container">
		<For each={METRICS}>
			{(metric) => (
				<div class="app-metric">
					<span class="app-metric-value">{metric.value}</span>
					<span class="app-metric-label">{metric.label}</span>
				</div>
			)}
		</For>
	</div>
);
