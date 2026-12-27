import { KolLink } from '@public-ui/preact';

export const Footer = () => (
	<footer className="app-footer">
		<div className="app-container app-footer-inner">
			<KolLink _href="https://public-ui.github.io" _label="Documentation" _target="_blank" />
			<span>{'Built with KoliBri — the accessible HTML standard.'}</span>
			<KolLink _href="https://github.com/public-ui/kolibri" _label="Source code" _target="_blank" />
		</div>
	</footer>
);
