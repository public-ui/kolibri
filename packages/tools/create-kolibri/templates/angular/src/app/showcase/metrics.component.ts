import { Component } from '@angular/core';

const METRICS = [
	{ label: 'Accessible components', value: '68' },
	{ label: 'Standards covered', value: 'WCAG 2.2 AA' },
	{ label: 'German regulation', value: 'BITV 2.0' },
	{ label: 'Color schemes', value: '2' },
];

@Component({
	selector: 'app-showcase-metrics',
	template: `
		<div class="app-metrics app-container">
			@for (metric of METRICS; track metric.label) {
				<div class="app-metric">
					<span class="app-metric-value">{{ metric.value }}</span>
					<span class="app-metric-label">{{ metric.label }}</span>
				</div>
			}
		</div>
	`,
})
export class MetricsComponent {
	protected readonly METRICS = METRICS;
}
