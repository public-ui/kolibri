import type { FC, PropsWithChildren } from 'react';
import React, { useContext } from 'react';

import { SnapshotContext } from '../shares/SnapshotContext';

/**
 * Hides its children while the visual tests capture the page (`?snapshot`).
 *
 * Wrap every KoliBri component that a sample needs but does not test – triggers, toggles, headings, notes, slotted
 * content. Otherwise a styling change of that component alters the snapshots of the component under test.
 * React roots created by a table's `render` callback do not receive the context.
 * See packages/tools/visual-tests/README.md.
 */
export const SnapshotHide: FC<PropsWithChildren> = ({ children }) => {
	const isSnapshot = useContext(SnapshotContext);

	return isSnapshot ? null : <>{children}</>;
};
