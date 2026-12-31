import type { JSX } from '@stencil/core';
import { h } from '@stencil/core';

import { BaseWebComponent } from '../../internal/functional-components/base-web-component';
import type { ResolvedButtonProps } from '../../internal/functional-components/button/resolve-props';
import { resolveCardCloseButtonProps } from '../../internal/functional-components/card/close-button';
import type { CardFCProps } from '../../internal/functional-components/card/component';
import { CardFC } from '../../internal/functional-components/card/component';
import type { DialogApi } from '../../internal/functional-components/dialog/api';
import { dialogPropsConfig } from '../../internal/functional-components/dialog/api';
import { DialogFC } from '../../internal/functional-components/dialog/component';
import type { PropsConfigShape } from '../../internal/functional-components/generic-types';
import { TooltipBehavior } from '../../internal/functional-components/tooltip/behavior';
import { dialogCallbacksProp, labelLangSegmentsProp, levelProp, variantDialogProp, widthProp } from '../../internal/props';
import type { HeadingLevel, KoliBriDialogEventCallbacks, LabelLangSegmentsPropType, WidthPropType } from '../../schema';
import { trimLabel } from '../../schema';
import type { ModalVariantPropType } from '../../schema/props';
import { createCtaRef } from '../../utils/element-interaction';
import { dispatchHostEvent, KolEvent } from '../../utils/events';
import { lockScroll, unlockScroll } from '../../utils/scroll-lock';
import { handleCancelOverlay } from '../../utils/tooltip-open-tracking';

/**
 * Orchestrator shared by `kol-dialog` and the deprecated `kol-modal`. Both render the same
 * `DialogFC`; the concrete element only declares the Stencil members and delegates from its
 * watchers, methods and lifecycle hooks.
 *
 * The card variant renders `CardFC` directly, so this class also owns the close button's resolved
 * props, its tooltip behavior and its ref.
 */
export abstract class BaseDialogWebComponent extends BaseWebComponent<DialogApi> {
	protected abstract readonly host?: HTMLElement;

	protected readonly dialogRef = createCtaRef<HTMLDialogElement>();
	private readonly cardCloseButtonRef = createCtaRef<HTMLButtonElement>();

	/** Drives the card close button's tooltip — it renders with `hideLabel`, so its label lives there. */
	private readonly cardCloseTooltipBehavior = new TooltipBehavior(this.stateAccess);

	/** Resolved once in `componentWillLoad`: the close button's configuration never changes. */
	private cardCloseButtonProps!: ResolvedButtonProps;

	protected readonly propsConfig: PropsConfigShape = dialogPropsConfig;

	// --- Lifecycle ---

	/** Resolves the card close button's props and hands them to its tooltip behavior. */
	protected initCardCloseButton(): void {
		this.cardCloseButtonProps = resolveCardCloseButtonProps(this.host);
		this.cardCloseTooltipBehavior.componentWillLoad({
			label: this.cardCloseButtonProps.label,
			align: this.cardCloseButtonProps.tooltipAlign,
		});
	}

	protected syncCardCloseTooltipListeners(): void {
		if (this.cardCloseButtonRef.el) {
			this.cardCloseTooltipBehavior.syncListeners(undefined, this.cardCloseButtonRef.el, true);
		}
	}

	protected teardownDialog(): void {
		this.closeDialog();
		unlockScroll(this);
		this.cardCloseTooltipBehavior.destroy();
	}

	// --- Prop application ---

	protected applyLabel(value?: LabelLangSegmentsPropType): void {
		this.applyProp(labelLangSegmentsProp, value);
	}

	protected applyLevel(value?: HeadingLevel): void {
		this.applyProp(levelProp, value);
	}

	protected applyOn(value?: KoliBriDialogEventCallbacks): void {
		this.applyProp(dialogCallbacksProp, value);
	}

	protected applyVariant(value?: ModalVariantPropType): void {
		this.applyProp(variantDialogProp, value);
	}

	protected applyWidth(value?: WidthPropType): void {
		this.applyProp(widthProp, value);
	}

	// --- Dialog control ---

	/*
	 * The optional chaining on the native methods is a workaround for HTMLDialogElement not being
	 * implemented in jsdom, which would otherwise fail the Jest tests.
	 */

	protected showDialog(modal: boolean): void {
		const dialog = this.dialogRef.el;
		if (dialog?.open) {
			return;
		}

		this.setState('modal', modal);
		if (modal) {
			dialog?.showModal?.();
			if (dialog) {
				lockScroll(this);
			}
		} else {
			dialog?.show?.();
		}

		this.getRenderProp('on').onToggle?.(true);
		if (this.host) {
			dispatchHostEvent(this.host, KolEvent.toggle, null, undefined, { newState: 'open', oldState: 'closed' } as EventInit);
		}
	}

	protected closeDialog(): void {
		this.dialogRef.el?.close?.();
	}

	// --- Event handling ---

	private readonly handleCancel = (event: Event): void => {
		// The `cancel` of a file input in the content bubbles up to the dialog as well.
		if (event.target !== this.dialogRef.el) {
			return;
		}

		handleCancelOverlay(event);
		if (event.defaultPrevented) return;

		this.getRenderProp('on').onCancel?.(event);
		if (this.host) {
			dispatchHostEvent(this.host, KolEvent.cancel, null, event);
		}
	};

	private readonly handleClose = (event: Event): void => {
		// Ignore close events that bubble up from child components (e.g. KolAlert).
		// Only react when the dialog element itself is the event origin.
		if (event.target !== this.dialogRef.el) {
			return;
		}

		unlockScroll(this);
		this.getRenderProp('on').onClose?.();
		this.getRenderProp('on').onToggle?.(false);
		if (this.host) {
			dispatchHostEvent(this.host, KolEvent.close);
			dispatchHostEvent(this.host, KolEvent.toggle, null, undefined, { newState: 'closed', oldState: 'open' } as EventInit);
		}
	};

	/** The card's close button closes the dialog, which then fires its own native close event. */
	private readonly handleCardClose = (): void => {
		this.cardCloseTooltipBehavior.hideTooltip();
		this.closeDialog();
	};

	// --- Render ---

	/**
	 * Stencil derives light-DOM slot relocation from the `<slot />` it finds in the element file,
	 * so each element supplies its own through `renderSlot`.
	 */
	protected abstract renderSlot(): JSX.Element;

	private buildCardProps(): CardFCProps {
		return {
			ariaDescriptionId: this.getState('ariaDescriptionId'),
			closeButtonProps: this.cardCloseButtonProps,
			handleClose: this.handleCardClose,
			hasCloser: true,
			headingId: this.getState('headingId'),
			label: this.getRenderProp('label'),
			level: this.getRenderProp('level'),
			refCloseButton: this.cardCloseButtonRef,
			refTooltip: this.cardCloseTooltipBehavior.setTooltipElementRef,
		};
	}

	protected renderDialogFC(): JSX.Element {
		const variant = this.getRenderProp('variant');
		const isCard = variant === 'card';

		return (
			<DialogFC
				handleCancel={this.handleCancel}
				handleClose={this.handleClose}
				label={trimLabel(this.getRenderProp('label'))}
				labelledBy={isCard ? this.getState('headingId') : undefined}
				modal={this.getState('modal')}
				refDialog={this.dialogRef}
				variant={variant}
				width={this.getRenderProp('width')}
			>
				{isCard ? <CardFC {...this.buildCardProps()}>{this.renderSlot()}</CardFC> : this.renderSlot()}
			</DialogFC>
		);
	}
}
