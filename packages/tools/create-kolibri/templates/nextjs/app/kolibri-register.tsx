'use client';

import { register } from '@public-ui/components';
import { defineCustomElements } from '@public-ui/components/loader';
import { DEFAULT } from '@public-ui/theme-default';
import type { FC, ReactNode } from 'react';
import { useEffect, useState } from 'react';

/**
 * Registers the KoliBri components on the client before the app content renders. The web
 * components need the DOM, so registration never runs during server rendering.
 */
export const KolibriRegister: FC<{ children: ReactNode }> = ({ children }) => {
	const [ready, setReady] = useState(false);

	useEffect(() => {
		void register(DEFAULT, defineCustomElements, { reflectInputValues: true }).then(() => setReady(true));
	}, []);

	return ready ? <>{children}</> : null;
};
