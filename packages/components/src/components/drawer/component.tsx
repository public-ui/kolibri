import type { JSX } from '@stencil/core';
import { Component, Element, h, Host, Method, Prop, State, Watch } from '@stencil/core';

import { BaseWebComponent } from '../../internal/functional-components/base-web-component';
import type { ResolvedButtonProps } from '../../internal/functional-components/button/resolve-props';
import { resolveCardCloseButtonProps } from '../../internal/functional-components/card/close-button';
import type { CardFCProps } from '../../internal/functional-components/card/component';
import type { DrawerApi } from '../../internal/functional-components/drawer/api';
import { drawerPropsConfig } from '../../internal/functional-components/drawer/api';
import { DrawerFC } from '../../internal/functional-components/drawer/component';
import type { PropsConfigShape, WebComponentInterface } from '../../internal/functional-components/generic-types';
import { TooltipBehavior } from '../../internal/functional-components/tooltip/behavior';
import { alignProp, drawerCallbacksProp, hasCloserProp, labelLangSegmentsProp, levelProp, openProp } from '../../internal/props';
import type { AlignPropType, HasCloserPropType, HeadingLevel, KoliBriModalEventCallbacks, LabelLangSegmentsPropType, OpenPropType } from '../../schema';
import { createUniqueId } from '../../utils/dev.utils';
import { createCtaRef } from '../../utils/element-interaction';
import { dispatchHostEvent, KolEvent } from '../../utils/events';
import { connectHostEvents, FIELD_EVENTS } from '../../utils/host-events';
import { lockScroll, unlockScroll } from '../../utils/scroll-lock';
import { handleCancelOverlay } from '../../utils/tooltip-open-tracking';

/**
 * @slot - The Content of drawer.
 */
@Component({
	tag: 'kol-drawer',
	styleUrls: {
		default: './style.scss',
	},
	shadow: true,
})
export class KolDrawer extends BaseWebComponent<DrawerApi> implements WebComponentInterface<DrawerApi> {
	@Element()
	private readonly host?: HTMLKolDrawerElement;

	@State()
	public ariaDescriptionId: string = createUniqueId('aria-description');

	/** Named `expanded` because the deprecated `open()` method occupies the member name `open`. */
	@State()
	public expanded: boolean = false;

	@State()
	public headingId: string = createUniqueId('drawer-heading');

	@State()
	public modal: boolean = true;

	private readonly dialogRef = createCtaRef<HTMLDialogElement>();

	private readonly wrapperRef = createCtaRef<HTMLDivElement>();

	private readonly cardCloseButtonRef = createCtaRef<HTMLButtonElement>();

	/** Drives the card close button's tooltip — it renders with `hideLabel`, so its label lives there. */
	private readonly cardCloseTooltipBehavior = new TooltipBehavior(this.stateAccess);

	/** Resolved once in `componentWillLoad`: the close button's configuration never changes. */
	private cardCloseButtonProps!: ResolvedButtonProps;

	protected readonly propsConfig: PropsConfigShape = drawerPropsConfig;

	/**
	 * Defines the visual orientation of the component.
	 */
	@Prop()
	public _align?: AlignPropType = undefined;

	@Watch('_align')
	public watchAlign(value?: AlignPropType): void {
		this.applyProp(alignProp, value);
	}

	/**
	 * Defines whether the element can be closed.
	 */
	@Prop()
	public _hasCloser?: HasCloserPropType = false;

	@Watch('_hasCloser')
	public watchHasCloser(value?: HasCloserPropType): void {
		this.applyProp(hasCloserProp, value);
	}

	/**
	 * Defines the visible or semantic label of the component (e.g. aria-label, label, headline, caption, summary, etc.).
	 */
	@Prop()
	public _label!: LabelLangSegmentsPropType;

	@Watch('_label')
	public watchLabel(value?: LabelLangSegmentsPropType): void {
		this.applyProp(labelLangSegmentsProp, value);
	}

	/**
	 * Defines which H-level from 1-6 the heading has. 0 specifies no heading and is shown as bold text.
	 */
	@Prop()
	public _level?: HeadingLevel = 0;

	@Watch('_level')
	public watchLevel(value?: HeadingLevel): void {
		this.applyProp(levelProp, value);
	}

	/**
	 * Specifies the EventCallback function to be called when the drawer is closing.
	 */
	@Prop()
	public _on?: KoliBriModalEventCallbacks = undefined;

	@Watch('_on')
	public watchOn(value?: KoliBriModalEventCallbacks): void {
		this.applyProp(drawerCallbacksProp, value);
	}

	/**
	 * Opens/expands the element when truthy, closes/collapses when falsy.
	 */
	@Prop()
	public _open?: OpenPropType = undefined;

	@Watch('_open')
	public watchOpen(value?: OpenPropType): void {
		this.applyProp(openProp, value, (v) => {
			this.setState('expanded', v);
			// Before the first render there is no dialog to drive — `componentDidLoad` does it.
			if (this.dialogRef.el) {
				this.openOrCloseBasedOnState();
			}
		});
	}

	/**
	 * Opens the drawer. Pass true to open as a modal drawer.
	 */
	@Method()
	public show(modal: boolean = false): Promise<void> {
		this.showDrawer(modal);
		return Promise.resolve();
	}

	/**
	 * Opens the drawer as a modal.
	 */
	@Method()
	public async showModal(): Promise<void> {
		await this.show(true);
	}

	/**
	 * Opens the drawer.
	 * @deprecated Use show() or showModal() instead.
	 */
	@Method()
	public async open(): Promise<void> {
		await this.show(false);
	}

	/**
	 * Closes the drawer.
	 */
	@Method()
	public close(): Promise<void> {
		this.closeDrawer();
		return Promise.resolve();
	}

	public connectedCallback(): void {
		connectHostEvents(this.host, { silenced: FIELD_EVENTS });
	}

	public componentWillLoad(): void {
		this.cardCloseButtonProps = resolveCardCloseButtonProps(this.host);
		this.cardCloseTooltipBehavior.componentWillLoad({
			label: this.cardCloseButtonProps.label,
			// The drawer sits at the viewport edge: a top tooltip has no room above the
			// button, so it stays `left` regardless of what the resolver returns.
			align: 'left',
		});

		this.watchAlign(this._align);
		this.watchHasCloser(this._hasCloser);
		this.watchLabel(this._label);
		this.watchLevel(this._level);
		this.watchOn(this._on);
		this.watchOpen(this._open);
	}

	/** The `<dialog>` only exists after the first render, so an initially open drawer opens here. */
	public componentDidLoad(): void {
		this.openOrCloseBasedOnState();
	}

	public componentDidRender(): void {
		if (this.cardCloseButtonRef.el) {
			this.cardCloseTooltipBehavior.syncListeners(undefined, this.cardCloseButtonRef.el, true);
		}
	}

	public disconnectedCallback(): void {
		unlockScroll(this);
		this.cardCloseTooltipBehavior.destroy();
	}

	/*
	 * The optional chaining on the native methods is a workaround for HTMLDialogElement not being
	 * implemented in jsdom, which would otherwise fail the Jest tests.
	 */

	private showDrawer(modal: boolean): void {
		const dialog = this.dialogRef.el;
		if (dialog?.open) {
			return;
		}

		this.setState('modal', modal);
		this.setState('expanded', true);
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

	/**
	 * Starts the close: the wrapper picks up `--is-closing` and plays the theme's slide-out
	 * animation, and {@link handleAnimationEnd} closes the `<dialog>` once it has finished. A theme
	 * without that animation has nothing to wait for and closes right away.
	 */
	private closeDrawer(): void {
		this.setState('expanded', false);

		const wrapper = this.wrapperRef.el;
		if (!wrapper) {
			return;
		}
		if (window.getComputedStyle(wrapper).animationName === 'none') {
			this.dialogRef.el?.close?.();
		}
	}

	private openOrCloseBasedOnState(): void {
		if (this.getState('expanded')) {
			this.showDrawer(this.getState('modal'));
		} else {
			this.closeDrawer();
		}
	}

	private readonly handleAnimationEnd = (event: AnimationEvent): void => {
		if (event.animationName.includes('slideOut')) {
			this.dialogRef.el?.close?.();
		}
	};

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
		// Ignore close events that bubble up from slotted content (e.g. KolAlert).
		// Only react when the dialog element itself is the event origin.
		if (event.target !== this.dialogRef.el) {
			return;
		}

		unlockScroll(this);
		this.closeDrawer();

		const on = this.getRenderProp('on');
		on.onClose?.();
		on.onToggle?.(false);
		if (this.host) {
			dispatchHostEvent(this.host, KolEvent.close);
			dispatchHostEvent(this.host, KolEvent.toggle, null, undefined, { newState: 'closed', oldState: 'open' } as EventInit);
		}
	};

	/** The card's close button starts the close; the `<dialog>` then fires its own close event. */
	private readonly handleCardClose = (): void => {
		this.cardCloseTooltipBehavior.hideTooltip();
		this.closeDrawer();
	};

	private buildCardProps(): CardFCProps {
		return {
			ariaDescriptionId: this.getState('ariaDescriptionId'),
			closeButtonProps: this.cardCloseButtonProps,
			handleClose: this.handleCardClose,
			hasCloser: this.getRenderProp('hasCloser'),
			headingId: this.getState('headingId'),
			label: this.getRenderProp('label'),
			level: this.getRenderProp('level'),
			refCloseButton: this.cardCloseButtonRef,
			refTooltip: this.cardCloseTooltipBehavior.setTooltipElementRef,
		};
	}

	public render(): JSX.Element {
		return (
			<Host>
				<DrawerFC
					align={this.getRenderProp('align')}
					ariaDescriptionId={this.getState('ariaDescriptionId')}
					cardProps={this.buildCardProps()}
					expanded={this.getState('expanded')}
					handleAnimationEnd={this.handleAnimationEnd}
					handleCancel={this.handleCancel}
					handleClose={this.handleClose}
					hasCloser={this.getRenderProp('hasCloser')}
					headingId={this.getState('headingId')}
					label={this.getRenderProp('label')}
					level={this.getRenderProp('level')}
					modal={this.getState('modal')}
					on={this.getRenderProp('on')}
					refDialog={this.dialogRef}
					refWrapper={this.wrapperRef}
				>
					<slot />
				</DrawerFC>
			</Host>
		);
	}
}
