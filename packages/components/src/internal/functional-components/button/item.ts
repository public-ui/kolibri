import type { JSXBase } from '@stencil/core/internal';

import { propagateResetEventToForm, propagateSubmitEventToForm } from '../../../components/form/controller';
import type { InternalButtonProps, StencilUnknown } from '../../../schema';
import { setEventTarget } from '../../../schema';
import { createUniqueId } from '../../../utils/dev.utils';
import { createCtaRef } from '../../../utils/element-interaction';
import { BaseWebComponent } from '../base-web-component';
import type { FunctionalComponentProps } from '../generic-types';
import { TooltipBehavior } from '../tooltip/behavior';
import type { ButtonApi } from './api';
import type { ButtonFcAttributes } from './component';
import type { ResolvedButtonProps } from './resolve-props';
import { resolveButtonProps } from './resolve-props';

/**
 * Attributes the embedding component puts on the `.kol-button` root, e.g. its BEM element class or
 * `hidden`.
 */
export type ButtonItemRootAttributes = Partial<Pick<JSXBase.HTMLAttributes<HTMLElement>, 'aria-hidden' | 'class' | 'hidden'>>;

/** Everything `ButtonFC` needs for one render pass, plus the ref of its root element. */
export type ButtonItemFcProps = FunctionalComponentProps<ButtonApi> &
	ButtonFcAttributes &
	ButtonItemRootAttributes & {
		/** Ref of the `.kol-button` root. */
		ref: (element?: HTMLElement) => void;
	};

/**
 * One orchestrated button embedded in another component's shadow DOM: everything `ButtonFC` needs
 * to render, plus the lifecycle hooks the surrounding web component has to drive.
 *
 * `ButtonFC` is stateless, but an embedded button is not: its tooltip behavior, its event handlers,
 * its element refs and its description id have to live somewhere. The item is a plain object with
 * closures, like `popover-button/item.ts`, so the embedding component composes one per button.
 *
 * The native events of the button leave the shadow root through the host events of the embedding
 * component (`connectHostEvents`), so the item emits none of its own.
 *
 * The button's form association is absent: an embedded button writes no form value of its own. Its
 * `_name` and `_value` reach the form only when it submits it.
 */
export type ButtonItem = {
	/**
	 * Resolves the button for the current render pass. Call once per render, so changed props such
	 * as `_disabled` or `_label` take effect.
	 */
	getFcProps(props: InternalButtonProps, rootAttributes?: ButtonItemRootAttributes): ButtonItemFcProps;
	/** The rendered `<button>`, once it is in the DOM. */
	getElement(): HTMLButtonElement | undefined;
	/** The `.kol-button` root, once it is in the DOM. */
	getRootElement(): HTMLElement | undefined;
	/** Re-registers the tooltip listeners. Call from `componentDidRender`. */
	syncListeners(): void;
	/** Tears down the tooltip behavior. Call from `disconnectedCallback`. */
	destroy(): void;
};

/**
 * @param getFlagHost - Element the theme-scoped `buttonVariantDefault` feature flag is resolved against.
 */
export const createButtonItem = (getFlagHost: () => HTMLElement | undefined): ButtonItem => {
	const tooltipBehavior = new TooltipBehavior(BaseWebComponent.stateLess);
	const ctaRef = createCtaRef<HTMLButtonElement>();
	const ariaDescriptionId = createUniqueId('aria-description');
	let resolved: ResolvedButtonProps | undefined;
	let value: StencilUnknown;
	let rootElement: HTMLElement | undefined;

	const handleClick = (event: MouseEvent): void => {
		tooltipBehavior.hideTooltip();

		const onClick = resolved?.on.onClick;
		if (typeof onClick === 'function') {
			setEventTarget(event, ctaRef.el);
			onClick(event, value);
		}

		if (resolved?.type === 'submit') {
			propagateSubmitEventToForm({ form: rootElement, name: resolved.name, ref: ctaRef.el, shouldSubmit: () => !event.defaultPrevented, value });
		} else if (resolved?.type === 'reset') {
			propagateResetEventToForm({ form: rootElement, ref: ctaRef.el, shouldReset: () => !event.defaultPrevented });
		}
	};

	const handleMouseDown = (event: MouseEvent): void => {
		resolved?.on.onMouseDown?.(event);
	};

	const handleFocus = (event: FocusEvent): void => {
		resolved?.on.onFocus?.(event);
	};

	const handleBlur = (event: FocusEvent): void => {
		resolved?.on.onBlur?.(event);
	};

	const refRoot = (element?: HTMLElement): void => {
		rootElement = element;
	};

	return {
		getFcProps: (props: InternalButtonProps, rootAttributes?: ButtonItemRootAttributes): ButtonItemFcProps => {
			resolved = resolveButtonProps(props, getFlagHost());
			value = props._value;

			tooltipBehavior.componentWillLoad({
				label: resolved.label,
				align: resolved.tooltipAlign,
			});

			return {
				...resolved,
				...rootAttributes,
				ariaDescriptionId,
				handleBlur,
				handleClick,
				handleFocus,
				handleMouseDown,
				ref: refRoot,
				refButton: ctaRef,
				refTooltip: tooltipBehavior.setTooltipElementRef,
			};
		},
		getElement: (): HTMLButtonElement | undefined => ctaRef.el,
		getRootElement: (): HTMLElement | undefined => rootElement,
		syncListeners: (): void => {
			if (ctaRef.el) {
				tooltipBehavior.syncListeners(undefined, ctaRef.el, true);
			}
		},
		destroy: (): void => {
			tooltipBehavior.destroy();
		},
	};
};
