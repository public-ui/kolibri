import type { FC } from 'react';

import { KolIcon } from '@public-ui/react';

const METRICS = [
	{ icon: 'kolicon-kolibri', label: 'Accessible components', value: '68' },
	{ icon: 'kolicon-check', label: 'Standards covered', value: 'WCAG 2.2 AA' },
	{ icon: 'kolicon-settings', label: 'German regulation', value: 'BITV 2.0' },
	{ icon: 'kolicon-link', label: 'Integrations', value: '14' },
];

export const Metrics: FC = () => (
	<div className="app-metrics app-container">
		{METRICS.map((metric) => (
			<div className="app-metric" key={metric.label}>
				<span className="app-metric-value">{metric.value}</span>
				<span className="app-metric-label">
					{metric.label}
					<KolIcon _icons={metric.icon} _label={`${metric.label} icon`} class="app-metric-icon" />
				</span>
			</div>
		))}
	</div>
);
