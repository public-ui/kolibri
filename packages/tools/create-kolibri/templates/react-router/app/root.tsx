import type { ReactNode } from 'react';
import { Links, Meta, Outlet, Scripts } from 'react-router';

import './shared/showcase.css';

export function Layout({ children }: { children: ReactNode }) {
	return (
		<html lang="en" dir="ltr">
			<head>
				<meta charSet="UTF-8" />
				<meta name="description" content="KoliBri seed project with React Router 8 framework mode and server rendering." />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<link rel="stylesheet" href="/assets/kolicons/style.css" />
				<title>KoliBri Showcase | React Router</title>
				<Meta />
				<Links />
			</head>
			<body>
				{children}
				<Scripts />
			</body>
		</html>
	);
}

export default function App() {
	return <Outlet />;
}
