import type { KolFocusOptions } from '../schema';
import { delegateClick as delegateClickImpl, setClick } from './element-click';
import { delegateFocus as delegateFocusImpl, setFocus } from './element-focus';

export type CtaRef<T extends HTMLElement = HTMLElement> = {
	(ref?: T): void;
	el?: T;
	isInactive?: () => boolean;
};

/**
 * Creates the ref that `focus()` and `click()` delegate to.
 *
 * @param isInactive - Optional predicate; while it returns `true`, the click decorators below
 *   resolve to a no-op. Focus delegation ignores it: a disabled element stays focusable and is
 *   only marked with `aria-disabled`.
 */
export function createCtaRef<T extends HTMLElement = HTMLElement>(isInactive?: () => boolean): CtaRef<T> {
	const ref = ((el?: T) => {
		ref.el = el;
	}) as CtaRef<T>;
	ref.isInactive = isInactive;
	return ref;
}

/**
 * Event handler for a disabled element. `aria-disabled` does not stop the browser from activating
 * an element, so the handlers of a disabled element cancel the default action (navigation, form
 * submission, checking, opening a picker) and keep the event from reaching the host's listeners.
 */
export const blockInactive = (event: Event): void => {
	event.preventDefault();
	event.stopPropagation();
};

/**
 * `mousedown` handler that keeps a control from taking focus on click or tap.
 *
 * Elements whose disabled state is only `aria-disabled` — an `<a>`, a `<summary>` — stay focusable
 * on pointer input in the native model: `tabindex="-1"` takes them out of the tab order but not
 * out of the click focus, and focus is the default action of `mousedown`. A native `disabled`
 * control refuses focus implicitly; these have to refuse it here.
 */
export const preventFocus = (event: MouseEvent): void => event.preventDefault();

const getClickTarget = (ref?: CtaRef): HTMLElement | undefined => (ref?.isInactive?.() === true ? undefined : ref?.el);

type MethodDecorator_ = (_target: object, _key: string, descriptor: PropertyDescriptor) => PropertyDescriptor;

function makeMethodDecorator(fn: (this_: Record<string, unknown>) => Promise<void>): MethodDecorator_ {
	return (_target, _key, descriptor) => {
		descriptor.value = async function (this: Record<string, unknown>) {
			return fn(this);
		};
		return descriptor;
	};
}

function makeFocusDecorator(fn: (this_: Record<string, unknown>, options?: KolFocusOptions) => Promise<void>): MethodDecorator_ {
	return (_target, _key, descriptor) => {
		descriptor.value = async function (this: Record<string, unknown>, options?: KolFocusOptions) {
			return fn(this, options);
		};
		return descriptor;
	};
}

/**
 * Method decorator for `focus()` on WC (non-shadow) components.
 * @param refPropName - Class property holding the focusable CtaRef
 */
export function directFocus(refPropName: string): MethodDecorator_ {
	return makeFocusDecorator((self, options) => {
		const element = (self[refPropName] as CtaRef | undefined)?.el;
		return element ? setFocus(element, options) : Promise.resolve();
	});
}

/**
 * Method decorator for `focus()` on shadow components.
 * Waits for theming before delegating focus to the ref element.
 * @param refPropName - Class property holding the focusable CtaRef
 */
export function delegateFocus(refPropName: string): MethodDecorator_ {
	return makeFocusDecorator((self, options) => {
		const host = self['host'] as HTMLElement | undefined;
		if (!host) return Promise.resolve();
		return delegateFocusImpl(host, () => {
			const element = (self[refPropName] as CtaRef | undefined)?.el;
			return element ? setFocus(element, options) : Promise.resolve();
		});
	});
}

/**
 * Method decorator for `click()` on shadow components.
 * Waits for theming before delegating click to the ref element.
 * @param refPropName - Class property holding the clickable CtaRef
 */
export function delegateClick(refPropName: string): MethodDecorator_ {
	return makeMethodDecorator((self) =>
		delegateClickImpl(self['host'] as HTMLElement, () => {
			const element = getClickTarget(self[refPropName] as CtaRef);
			return element ? setClick(element) : Promise.resolve();
		}),
	);
}
