import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, State, Watch } from '@stencil/core';

import { BaseWebComponent } from '../../internal/functional-components/base-web-component';
import type { FormApi } from '../../internal/functional-components/form/api';
import { formPropsConfig } from '../../internal/functional-components/form/api';
import { FormFC } from '../../internal/functional-components/form/component';
import type { FormErrorLinkItem } from '../../internal/functional-components/form/error-link-item';
import { createFormErrorLinkItem } from '../../internal/functional-components/form/error-link-item';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import { errorListProp, formCallbacksProp, requiredTextProp } from '../../internal/props';
import type { ErrorListPropType, KolFocusOptions, KoliBriFormCallbacks, Stringified } from '../../schema';
import { createUniqueId } from '../../utils/dev.utils';
import { dispatchHostEvent, KolEvent } from '../../utils/events';
import { connectHostEvents, FIELD_EVENTS } from '../../utils/host-events';

/**
 * Scroll options used when a caller does not pass any — the error list is reached by scrolling
 * the focused link into view, not by jumping to it.
 */
const SCROLL_OPTIONS_FALLBACK: KolFocusOptions = {
	behavior: 'smooth',
	block: 'nearest',
};

/**
 * Delay before the first error-list link is focused. The list is rendered in the same pass that
 * sets the errors, so the focus has to wait for the browser to lay it out.
 */
const FOCUS_ERROR_LIST_DELAY = 250;

/**
 * The **Form** component is used to wrap all input fields, correctly position the required-fields hint text, and forward the `submit` and `reset` events.
 *
 * @slot - The content of the form.
 */
@Component({
	tag: 'kol-form',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolForm extends BaseWebComponent<FormApi> implements WebComponentInterface<FormApi> {
	@Element()
	private readonly host?: HTMLKolFormElement;

	@State()
	public errorLinkItems: FormErrorLinkItem[] = [];

	/**
	 * Ids of the error-list alert. Plain fields rather than `@State()`: both are created once per
	 * instance and never change, so nothing would re-render on them.
	 */
	private readonly alertHeadingId = createUniqueId('alert-heading');

	private readonly closerAriaDescriptionId = createUniqueId('closer-description');

	protected readonly propsConfig: PropsConfigShape = formPropsConfig;

	/**
	 * A list of error objects that each describe an issue encountered in the form.
	 * Each error object contains a message and a selector for identifying the form element related to the error.
	 */
	@Prop()
	public _errorList?: ErrorListPropType[] = undefined;

	@Watch('_errorList')
	public watchErrorList(value?: ErrorListPropType[]): void {
		this.applyProp(errorListProp, value, (errorList) => {
			this.setRenderProp('errorList', errorList);
			this.errorLinkItems = errorList.map((error) => createFormErrorLinkItem(error, this.focusErrorTarget));
		});
	}

	/**
	 * Defines the callback functions for form events.
	 */
	@Prop()
	public _on?: KoliBriFormCallbacks = undefined;

	@Watch('_on')
	public watchOn(value?: KoliBriFormCallbacks): void {
		this.applyProp(formCallbacksProp, value);
	}

	/**
	 * Defines whether the mandatory-fields-hint should be shown. A string overrides the default text.
	 */
	@Prop()
	public _requiredText?: Stringified<boolean> = true;

	@Watch('_requiredText')
	public watchRequiredText(value?: Stringified<boolean>): void {
		this.applyProp(requiredTextProp, value);
	}

	/**
	 * Scrolls to the error list and focuses the first link.
	 */
	@Method()
	public focusErrorList(options?: KolFocusOptions): Promise<void> {
		setTimeout(() => {
			this.errorLinkItems[0]?.focus(options ?? SCROLL_OPTIONS_FALLBACK);
		}, FOCUS_ERROR_LIST_DELAY);
		return Promise.resolve();
	}

	public connectedCallback(): void {
		connectHostEvents(this.host, { silenced: FIELD_EVENTS });
	}

	public componentWillLoad(): void {
		this.watchErrorList(this._errorList);
		this.watchOn(this._on);
		this.watchRequiredText(this._requiredText);
	}

	/**
	 * Bound to the form element's `submit`. Not every submit reaches it: a button inside the form
	 * routes through `form/controller#propagateSubmitEventToForm`, which invokes `_on.onSubmit`
	 * itself.
	 */
	private readonly handleSubmit = (event: Event): void => {
		const onSubmit = this.getRenderProp('on').onSubmit;
		if (typeof onSubmit === 'function') {
			onSubmit(event as SubmitEvent);
		}
		if (this.host) {
			dispatchHostEvent(this.host, KolEvent.submit, null, event);
		}
		event.preventDefault();
	};

	private readonly handleReset = (event: Event): void => {
		const onReset = this.getRenderProp('on').onReset;
		if (typeof onReset === 'function') {
			onReset(event);
		}
		if (this.host) {
			dispatchHostEvent(this.host, KolEvent.reset, null, event);
		}
		event.preventDefault();
	};

	/** Focuses the form control an error entry points at, identified by a CSS selector. */
	private readonly focusErrorTarget = (selector: string, options?: KolFocusOptions): void => {
		const targetElement = this.resolveErrorTarget(selector);
		if (targetElement && typeof targetElement.focus === 'function') {
			targetElement.focus(options ?? SCROLL_OPTIONS_FALLBACK);
		}
	};

	/**
	 * Resolves the element an error entry points at. A form field may carry its id as a property
	 * only: the web components re-assign the host id internally, so an id selector does not
	 * necessarily match an attribute. Falls back to the plain id comparison for that case.
	 */
	private resolveErrorTarget(selector: string): HTMLElement | null {
		const element = document.querySelector<HTMLElement>(selector);
		if (element) {
			return element;
		}
		const rawId = selector.startsWith('#') ? selector.slice(1) : null;
		if (!rawId) {
			return null;
		}
		return [...document.body.querySelectorAll<HTMLElement>('*')].find((el) => el.id === rawId) ?? null;
	}

	public render(): JSX.Element {
		return (
			<Host>
				<FormFC
					alertHeadingId={this.alertHeadingId}
					closerAriaDescriptionId={this.closerAriaDescriptionId}
					errorList={this.getRenderProp('errorList')}
					errorLinkItems={this.errorLinkItems}
					handleReset={this.handleReset}
					handleSubmit={this.handleSubmit}
					on={this.getRenderProp('on')}
					requiredText={this.getRenderProp('requiredText')}
				/>
			</Host>
		);
	}
}
