import { getFeatureFlag } from 'adopted-style-sheets';

export type DisabledBehavior = 'native' | 'focusable';

const DEFAULT_DISABLED_BEHAVIOR: DisabledBehavior = 'native';

/**
 * Reads the disabled model the active theme declares with its `disabledBehavior` feature flag (or
 * that the application overrides through the `features` option of `register`).
 *
 * Without the flag the components keep the native model: the disabled element carries the native
 * `disabled` attribute, cannot be reached with the keyboard and is not operable by the browser.
 * The `focusable` model keeps the element focusable and in the tab order, marks it with
 * `aria-disabled` and cancels every activation in the component handlers.
 *
 * Always pass the component host so the value resolves for the active theme.
 */
export const getDisabledBehavior = (host?: HTMLElement | ParentNode | null): DisabledBehavior => {
	const value: unknown = getFeatureFlag('disabledBehavior', host);
	return value === 'focusable' ? 'focusable' : DEFAULT_DISABLED_BEHAVIOR;
};

type DisabledInteractiveAttributes = {
	disabled?: boolean;
	'aria-disabled'?: 'true';
};

/**
 * The disabled attribute family of the given model: the native `disabled` attribute in the native
 * model, `aria-disabled` in the focusable model. Spread it onto the interactive element.
 */
export const disabledInteractiveAttributes = (behavior: DisabledBehavior, disabled: boolean): DisabledInteractiveAttributes =>
	behavior === 'focusable' ? { 'aria-disabled': disabled ? 'true' : undefined } : { disabled: disabled || undefined };
