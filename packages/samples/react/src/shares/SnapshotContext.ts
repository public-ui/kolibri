import { createContext } from 'react';

/**
 * Is `true` while the visual tests capture the page (`?snapshot`).
 * `?hideMenus` alone keeps the complete sample. See packages/tools/visual-tests/README.md.
 */
export const SnapshotContext = createContext<boolean>(false);
