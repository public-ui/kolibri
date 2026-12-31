import type { AlignPropType, InternalButtonProps, StencilUnknown } from '../../../schema';
import { setEventTarget } from '../../../schema';
import { createUniqueId } from '../../../utils/dev.utils';
import { dispatchHostEvent, KolEvent } from '../../../utils/events';
import { BaseWebComponent } from '../base-web-component';
import type { ButtonApi } from '../button/api';
import type { ResolvedButtonProps } from '../button/resolve-props';
import { resolveButtonProps } from '../button/resolve-props';
import type { FunctionalComponentProps } from '../generic-types';
import { TooltipBehavior } from '../tooltip/behavior';

/**
 * Everything `TabsFC` needs to render one embedded button: the resolved `ButtonFC` props and the
 * ref of the box around the button.
 */
export type TabsButton = {
	buttonProps: FunctionalComponentProps<ButtonApi>;
};

/**
 * One orchestrated button of `kol-tabs` — a tab or the create button.
 *
 * `ButtonFC` is stateless, but a tab button is not: its tooltip behavior, its event handlers and
 * its element refs have to live somewhere. This item holds that orchestration. It is a plain
 * object with closures, like `popover-button/item.ts`, so `kol-tabs` composes one per button.
 *
 * Two pieces of the button orchestration are deliberately absent:
 * - **Form association.** Tab buttons are `type="button"` without `_name`, so there is no form
 *   field to write the value into.
 * - **Submit/reset propagation.** Same reason: neither type is ever set.
 */
export type TabsButtonItem = {
	/**
	 * Resolves the button props for the current render pass. Call once per render: the selected tab
	 * changes the tab index, the variant and `aria-selected` of every tab.
	 *
	 * @param props - The button configuration, in the shape of the `kol-button` props.
	 * @param flagHost - Element the theme-scoped `buttonVariantDefault` feature flag is resolved against.
	 */
	getButton(props: InternalButtonProps, flagHost?: HTMLElement): TabsButton;
	/** The rendered `<button>`, once it is in the DOM. */
	getButtonElement(): HTMLButtonElement | undefined;
	/** Re-registers the tooltip listeners. Call from `componentDidRender`. */
	syncListeners(): void;
	/** Tears down the tooltip behavior. */
	destroy(): void;
};

/** @param getHost - The host of the tabs, which emits the `click` of the button with its value. */
export const createTabsButtonItem = (getHost: () => HTMLElement | undefined): TabsButtonItem => {
	const tooltipBehavior = new TooltipBehavior(BaseWebComponent.stateLess);
	const ariaDescriptionId = createUniqueId('aria-description');
	let resolved: ResolvedButtonProps | undefined;
	let value: StencilUnknown;
	let buttonElement: HTMLButtonElement | undefined;

	const handleClick = (event: MouseEvent): void => {
		tooltipBehavior.hideTooltip();

		const onClick = resolved?.on.onClick;
		if (typeof onClick === 'function') {
			setEventTarget(event, buttonElement);
			onClick(event, value);
		}
		const host = getHost();
		if (host) {
			dispatchHostEvent(host, KolEvent.click, value, event);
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

	const refButton = (element?: HTMLButtonElement): void => {
		buttonElement = element;
	};

	return {
		getButton: (props: InternalButtonProps, flagHost?: HTMLElement): TabsButton => {
			resolved = resolveButtonProps(props, flagHost);
			value = props._value;

			tooltipBehavior.componentWillLoad({
				label: resolved.label,
				align: resolved.tooltipAlign as AlignPropType,
			});

			return {
				buttonProps: {
					...resolved,
					ariaDescriptionId,
					handleBlur,
					handleClick,
					handleFocus,
					handleMouseDown,
					refButton,
					refTooltip: tooltipBehavior.setTooltipElementRef,
				},
			};
		},
		getButtonElement: (): HTMLButtonElement | undefined => buttonElement,
		syncListeners: (): void => {
			if (buttonElement) {
				tooltipBehavior.syncListeners(undefined, buttonElement, true);
			}
		},
		destroy: (): void => {
			tooltipBehavior.destroy();
		},
	};
};
