import { KolForm } from '@public-ui/react-v19';
import type { ComponentProps, FC } from 'react';
import React, { useContext } from 'react';

import { SnapshotContext } from '../shares/SnapshotContext';

/**
 * Wraps form fields in a KolForm, but renders only the fields while the visual tests capture the page (`?snapshot`).
 *
 * Use it wherever the fields are under test and the form is not.
 */
export const SampleForm: FC<ComponentProps<typeof KolForm>> = ({ children, ...props }) => {
	const isSnapshot = useContext(SnapshotContext);

	return isSnapshot ? <>{children}</> : <KolForm {...props}>{children}</KolForm>;
};
