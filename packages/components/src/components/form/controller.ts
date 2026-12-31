import { transformTag } from '@stencil/core';

import { KolFormTag } from '../../core/component-names';
import type { StencilUnknown } from '../../schema';
import { devHint, getExperimentalMode, KoliBriDevHelper, Log, setEventTarget } from '../../schema';

const searchFormElement = (el?: HTMLElement | ParentNode | null): HTMLElement | ParentNode | null | undefined => {
	if (getExperimentalMode()) {
		devHint(`↓ Search form element start.`);
		Log.debug(el);
	}
	while (el instanceof HTMLElement && el.tagName !== 'FORM' && el.tagName !== transformTag(KolFormTag).toUpperCase()) {
		try {
			if (el.parentElement instanceof HTMLElement) {
				el = el.parentElement;
			} else if (el.parentNode instanceof ShadowRoot) {
				el = el.parentNode.host;
			} else {
				el = null;
			}
		} catch {
			/**
			 * Try is needed for SSR.
			 * - no HTMLElement is available
			 * - no ShadowRoot is available
			 */
		}
		if (getExperimentalMode()) {
			Log.debug(el);
		}
	}
	if (getExperimentalMode()) {
		devHint(`↑ Search form element finished.`);
	}
	return el;
};

const resetForm = (form?: HTMLElement | ParentNode | null): void => {
	if (form instanceof HTMLElement) {
		const event = new Event('reset', {
			bubbles: true,
			cancelable: true,
		});
		if (form.tagName === 'FORM') {
			setEventTarget(event, form);
			form.dispatchEvent(event);
		} else if (form.tagName === transformTag(KolFormTag).toUpperCase()) {
			// Dispatch on the inner form element, so the kol-form submit/reset handling runs exactly like for a
			// native submit: it calls the `_on` callbacks and emits the DOM event (`reset`) on the host.
			const innerForm = KoliBriDevHelper.querySelector<HTMLFormElement>('form', form);
			if (innerForm) {
				setEventTarget(event, innerForm);
				innerForm.dispatchEvent(event);
			}
		}
	}
};

export const propagateResetEventToForm = (
	options: {
		form?: HTMLElement | ParentNode | null;
		ref?: HTMLElement;
		/** Decides after the triggering event has been dispatched completely whether the form is reset. */
		shouldReset?: () => boolean;
	} = {},
): void => {
	const form = searchFormElement(options.form);
	if (options.shouldReset) {
		const { shouldReset } = options;
		setTimeout(() => shouldReset() && resetForm(form));
	} else {
		resetForm(form);
	}
};

/**
 * Runs the submission with a hidden native submit button that carries the name and value of the
 * triggering button. That one sits in a shadow DOM and is no descendant of the form, so it cannot be
 * the submitter itself: `event.submitter` is the native button, not the KoliBri one. Without a name
 * there is nothing to contribute, and the submission runs without a submit button.
 */
const withSubmitButton = (
	form: HTMLFormElement,
	{ name, value }: { name?: string; value?: StencilUnknown },
	submit: (submitButton?: HTMLButtonElement) => void,
): void => {
	if (typeof name !== 'string' || name.length === 0) {
		submit();
		return;
	}
	const submitButton = document.createElement('button');
	submitButton.type = 'submit';
	submitButton.hidden = true;
	submitButton.name = name;
	if (value !== undefined) {
		// Complex values have no native button value; only primitives render as one.
		submitButton.value = typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' ? String(value) : '';
	}
	form.appendChild(submitButton);
	try {
		submit(submitButton);
	} finally {
		submitButton.remove();
	}
};

export const propagateSubmitEventToForm = (
	options: {
		form?: HTMLElement | ParentNode | null;
		ref?: HTMLElement;
		/** Decides after the triggering event has been dispatched completely whether the form is submitted. */
		shouldSubmit?: () => boolean;
		/** The name the triggering submit button contributes to the form data; its value joins it when set. */
		name?: string;
		value?: StencilUnknown;
	} = {},
): void => {
	const shouldSubmit = options.shouldSubmit ?? (() => true);
	const form = searchFormElement(options.form);
	if (form instanceof HTMLElement) {
		const createSubmitEvent = (submitter: HTMLElement): SubmitEvent =>
			new SubmitEvent('submit', {
				bubbles: true,
				cancelable: true,
				submitter,
			});
		/**
		 * TODO: Wenn Formular-Action (nicht Ajax oder JS) verwendet wird,
		 *       dann müssen wir das Event an das HTMLFormElement innerhalb
		 *       der HTMLKolFormElements propagieren, wenn kein onSubmit
		 *       gesetzt wurde.
		 *
		 * TODO: Form-associated custom elements:
		 *       - https://web.dev/more-capable-form-controls/
		 *       - https://github.com/public-ui/kolibri/issues/946
		 */
		if (form.tagName === 'FORM') {
			if (getExperimentalMode() && (form as HTMLFormElement).noValidate === false) {
				devHint(`If you have not focusable or hidden form fields in your form, you should enable noValidate for your form.`, {
					force: true,
				});
				// (form as HTMLFormElement).noValidate = true; do not make this implicit
			}
			// Use setTimeout to ensure onChange has been called first
			setTimeout(() => {
				if (!shouldSubmit()) {
					return;
				}
				// See https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/requestSubmit
				if (typeof (form as HTMLFormElement).requestSubmit === 'function') {
					withSubmitButton(form as HTMLFormElement, options, (submitButton) => (form as HTMLFormElement).requestSubmit(submitButton));
				} else {
					const event = createSubmitEvent(form);
					setEventTarget(event, form);
					form.dispatchEvent(event);
				}
			});
		} else if (form.tagName === transformTag(KolFormTag).toUpperCase()) {
			// Dispatch on the inner form element, so the kol-form submit handling runs exactly like for a
			// native submit: it calls the `_on` callbacks and emits the DOM event (`submit`) on the host.
			const innerForm = KoliBriDevHelper.querySelector<HTMLFormElement>('form', form);
			if (innerForm) {
				// Use setTimeout to ensure onChange has been called first
				setTimeout(() => {
					if (shouldSubmit()) {
						withSubmitButton(innerForm, options, (submitButton) => {
							const event = createSubmitEvent(submitButton ?? form);
							setEventTarget(event, innerForm);
							innerForm.dispatchEvent(event);
						});
					}
				});
			}
		}
	}
};

/** Whether a native picker of the input is open; `false` in a browser without the `:open` pseudo class. */
const isPickerOpen = (ref?: HTMLElement): boolean => {
	try {
		return ref?.matches(':open') ?? false;
	} catch {
		return false;
	}
};

/**
 * Enter submits the surrounding form like the implicit submission of a native form: not while an IME
 * composition is active, not when the default of the key event is prevented, and not when Enter opened a
 * native picker of the input (e.g. the calendar of a date input).
 */
export const submitFormOnEnter = (
	event: KeyboardEvent,
	options: {
		form?: HTMLElement | ParentNode | null;
		ref?: HTMLElement;
	},
): void => {
	if ((event.code === 'Enter' || event.code === 'NumpadEnter') && !event.isComposing) {
		propagateSubmitEventToForm({
			...options,
			shouldSubmit: () => !event.defaultPrevented && !isPickerOpen(options.ref),
		});
	}
};
