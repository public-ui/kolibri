import type { FC, ReactNode } from 'react';

import { KolibriRegister } from './kolibri-register';

export const metadata = {
	description: 'KoliBri seed project with Next.js, client rendering and React Hook Form.',
	title: 'KoliBri Showcase | Next.js',
};

const RootLayout: FC<{ children: ReactNode }> = ({ children }) => (
	<html lang="en" dir="ltr">
		<body>
			<link href="/showcase.css" rel="stylesheet" />
			{/* React hoists the stylesheet link into the head. */}
			<link href="/assets/kolicons/style.css" rel="stylesheet" />
			<KolibriRegister>{children}</KolibriRegister>
		</body>
	</html>
);

export default RootLayout;
