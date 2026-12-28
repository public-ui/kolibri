import type { Callback } from '../../enums/callback';
import type { EventValueOrEventCallback } from '../../types/callbacks';
import { createCallbacksPropDefinition } from '../helpers/factory';

/**
 * Callback functions shared by the collapsible components (`kol-accordion`, `kol-details`).
 *
 * Both components expose the same toggle interaction — a heading button that expands and collapses
 * the content region — so they share one callback contract instead of two near-identical ones.
 */
export type CollapsibleCallbacksPropType<T> = {
	[Callback.onClick]?: EventValueOrEventCallback<MouseEvent, T>;
	[Callback.onToggle]?: EventValueOrEventCallback<MouseEvent, T>;
};

/**
 * Callbacks prop shared by `kol-accordion` and `kol-details` — both expose the same
 * `onClick`/`onToggle` pair on their heading toggle button.
 */
export const collapsibleCallbacksProp = createCallbacksPropDefinition<CollapsibleCallbacksPropType<boolean>>();
