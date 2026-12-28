import { autoUpdate } from '@floating-ui/dom';

import type { PopoverApi } from '../../schema/api/popover';
import { popoverPropsConfig } from '../../schema/api/popover';
import type { BehaviorInterface, ResolvedInputProps, StateAccess } from '../../schema/generic-types';
import { alignProp } from '../../schema/props';
import { alignFloatingElements } from '../../utils/align-floating-elements';
import { BaseBehavior } from '../base-behavior';

/**
 * Shows and hides a native popover (`popover="auto"`) and keeps it aligned to its trigger element
 * while it is open.
 *
 * The open state is not kept here: the native popover reports it through its `toggle` event, which
 * the composing web component listens to, so a light dismiss (Escape, click outside) is reflected
 * as well.
 */
export class PopoverBehavior extends BaseBehavior<PopoverApi> implements BehaviorInterface<PopoverApi> {
	private show = false;
	private popoverElement?: HTMLDivElement;
	private arrowElement?: HTMLDivElement;
	private triggerElement?: HTMLElement;
	private cleanupAutoUpdate?: () => void;

	public constructor(stateAccess: StateAccess<PopoverApi>) {
		super(stateAccess, popoverPropsConfig);
	}

	public componentWillLoad(props: ResolvedInputProps<PopoverApi>): void {
		this.watchAlign(props.align);
	}

	public watchAlign(value?: string): void {
		this.applyProp(alignProp, value, (v) => {
			this.setRenderProp('align', v);
		});
	}

	/**
	 * Opens or closes the popover. A popover element that is not connected yet is toggled in the next
	 * animation frame, after the first render has attached it.
	 */
	public setShow(value: boolean): void {
		this.show = value;
		if (!this.popoverElement) {
			return;
		}

		if (this.popoverElement.isConnected) {
			this.toggleVisibility();
		} else {
			requestAnimationFrame(() => {
				this.toggleVisibility();
			});
		}
	}

	public setPopoverElementRef = (element?: HTMLDivElement): void => {
		this.popoverElement?.removeEventListener('beforetoggle', this.handleBeforeToggle);
		this.popoverElement = element;
		this.arrowElement = element?.querySelector('.kol-popover__arrow') as HTMLDivElement | undefined;
		element?.addEventListener('beforetoggle', this.handleBeforeToggle);
	};

	public setTriggerElement = (element?: HTMLElement): void => {
		this.triggerElement = element;
	};

	public destroy(): void {
		this.cleanupAutoUpdate?.();
		this.cleanupAutoUpdate = undefined;
		this.setPopoverElementRef(undefined);
		this.triggerElement = undefined;
	}

	private readonly handleBeforeToggle = (event: Event): void => {
		// Native focus restoration can miss slotted content. :focus-within includes assigned nodes
		// and still matches while the popover is about to close.
		if ((event as ToggleEvent).newState === 'closed' && this.popoverElement?.matches(':focus-within')) {
			this.triggerElement?.focus({ preventScroll: true });
		}
	};

	private toggleVisibility(): void {
		if (!this.popoverElement) {
			return;
		}
		const isOpen = this.popoverElement.matches(':popover-open');
		if (this.show) {
			if (!isOpen) {
				try {
					this.popoverElement.showPopover();
					this.setupAutoUpdate();
					void this.alignPopover();
				} catch {
					// Ignore DOMException if already open
				}
			}
		} else if (isOpen) {
			const hasFocusInside = this.popoverContainsFocus();
			try {
				this.popoverElement.hidePopover();
				this.cleanupAutoUpdate?.();
				this.cleanupAutoUpdate = undefined;
			} catch {
				// Ignore DOMException if already closed
			}
			// The popover is shown without a `source`, so it has no invoker the browser could restore
			// the focus to and the focus would fall back to the body. Send it to the trigger instead.
			if (hasFocusInside && this.triggerElement) {
				this.triggerElement.focus();
			}
		}
	}

	private getDeepActiveElement(): Element | null {
		let element: Element | null = document.activeElement;
		while (element?.shadowRoot?.activeElement) {
			element = element.shadowRoot.activeElement;
		}
		return element;
	}

	private composedParent(element: Element): Element | null {
		// Slotted content is rendered inside the popover through its slot, so the assigned slot is
		// the parent in the flattened tree — not the light-DOM parent.
		const slot = element.assignedSlot;
		if (slot) {
			return slot;
		}
		if (element.parentElement) {
			return element.parentElement;
		}
		const rootNode = element.getRootNode();
		return rootNode instanceof ShadowRoot ? rootNode.host : null;
	}

	/** Whether the focus lies in the popover itself or in content slotted into it. */
	private popoverContainsFocus(): boolean {
		let element: Element | null = this.getDeepActiveElement();
		while (element) {
			if (element === this.popoverElement) {
				return true;
			}
			element = this.composedParent(element);
		}
		return false;
	}

	private alignPopover = async (): Promise<void> => {
		if (!this.popoverElement || !this.triggerElement) {
			return;
		}

		await alignFloatingElements({
			align: this.getRenderProp('align'),
			referenceElement: this.triggerElement,
			arrowElement: this.arrowElement,
			floatingElement: this.popoverElement,
		});
	};

	private setupAutoUpdate = (): void => {
		if (!this.popoverElement || !this.triggerElement || this.cleanupAutoUpdate) {
			return;
		}

		this.cleanupAutoUpdate = autoUpdate(this.triggerElement, this.popoverElement, () => {
			void this.alignPopover();
		});
	};
}
