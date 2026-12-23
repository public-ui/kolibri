import type { FC } from 'react';

const METRICS = [
	{ label: 'Accessible components', value: '68' },
	{ label: 'Standards covered', value: 'WCAG 2.2 AA' },
	{ label: 'German regulation', value: 'BITV 2.0' },
	{ label: 'Color schemes', value: '2' },
];

export const Metrics: FC = () => (
	<div className="app-metrics app-container">
		{METRICS.map((metric) => (
			<div className="app-metric" key={metric.label}>
				<span className="app-metric-value">{metric.value}</span>
				<span className="app-metric-label">{metric.label}</span>
			</div>
		))}
	</div>
);
