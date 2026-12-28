import React, { FC } from 'react';

import { KolBreadcrumb, KolLink, KolLinkButton, KolNav, KolPagination, KolSkipNav } from '@public-ui/react';

const LINKS = [
	{ _href: '#/home', _icons: 'codicon codicon-home', _label: 'Home' },
	{ _children: [{ _href: '#/imprint', _label: 'Imprint' }], _href: '#/about', _label: 'About' },
];

export const Navigation: FC = () => (
	<>
		<KolSkipNav _ariaLabel="Skip links" _links={[{ _href: '#app', _label: 'Content' }]} />
		<KolBreadcrumb _ariaLabel="Breadcrumb" _links={LINKS} />
		<KolNav _ariaLabel="Main navigation" _compact _hasCompactButton _links={LINKS} />
		<KolLink _href="#/help" _label="Help" />
		<KolLinkButton _ariaControls="content" _disabled _href="#/archive" _label="Archive" />
		<KolPagination _label="Results" _page={1} _total={5} _on={{ onClick: (_event, page) => console.log(page) }} />
	</>
);
