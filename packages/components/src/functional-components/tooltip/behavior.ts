import { autoUpdate } from '@floating-ui/dom';

import type { AlignPropType, LabelLangSegmentsPropType } from '../../schema';
import { getDocument } from '../../schema';
import type { TooltipApi } from '../../schema/api/tooltip';
import { tooltipPropsConfig } from '../../schema/api/tooltip';
import type { BehaviorInterface, ResolvedInputProps, StateAccess } from '../../schema/generic-types';
import { alignProp, badgeTextProp, idProp } from '../../schema/props';
import { alignFloatingElements } from '../../utils/align-floating-elements';
import { hideOverlay, showOverlay } from '../../utils/overlay';
import { tooltipClosed, tooltipOpened } from '../../utils/tooltip-open-tracking';
import { BaseBehavior } from '../base-behavior';

export class TooltipBehavior extends BaseBehavior<TooltipApi> implements BehaviorInterface<TooltipApi> {
	private previousSibling?: HTMLElement;
	private tooltipElement?: HTMLElement;

	private hasFocusIn = false;
	private hasMouseIn = false;
	private isHiddenForCurrentVisit = false;
	private overFocusTimeout?: ReturnType<typeof setTimeout>;
	private cleanupAutoPositioning?: () => void;

	public constructor(stateAccess: StateAccess<TooltipApi>) {
		super(stateAccess, tooltipPropsConfig);
	}

	public componentWillLoad(props: ResolvedInputProps<TooltipApi>): void {
		this.watchLabel(props.label);
		this.watchAlign(props.align);
		this.watchBadgeText(props.badgeText);
		this.watchId(props.id);
	}

	/*
	 * The watchers take values the host component has already validated through its own prop
	 * definitions; the behavior stores them without validating them again. An unset value restores
	 * the default of align, badge text and id.
	 */
	public watchLabel(value?: LabelLangSegmentsPropType): void {
		// The empty string is the expert-slot sentinel of the host's label: the tooltip has no expert
		// slot and records the "not set" state.
		if (value) {
			this.setRenderProp('label', value);
		} else {
			this.unsetRenderProp('label');
		}
	}

	public watchAlign(value?: AlignPropType): void {
		this.setRenderProp('align', value ?? alignProp.getDefaultValue());
	}

	public watchBadgeText(value?: string): void {
		this.setRenderProp('badgeText', value ?? badgeTextProp.getDefaultValue());
	}

	public watchId(value?: string): void {
		this.setRenderProp('id', value ?? idProp.getDefaultValue());
	}

	public initContext(previousSibling: HTMLElement | undefined): void {
		this.previousSibling = previousSibling;
	}

	public syncListeners(last?: HTMLElement | null, next?: HTMLElement | null, replacePreviousSibling = false): void {
		if (last) {
			this.removeListeners(last);
		}
		if (next) {
			if (replacePreviousSibling) {
				this.previousSibling = next;
			}
			/* The removal makes repeated syncs idempotent: renders and reconnects re-run the sync
			   without duplicating listeners, since the elements persist across a reattachment. */
			this.removeListeners(next);
			this.addListeners(next);
		}
	}

	public handleEventListeners(host: HTMLElement): void {
		const nextSibling = host.previousElementSibling as HTMLElement | null;
		this.syncListeners(this.previousSibling, nextSibling, true);
	}

	public hideTooltip(): void {
		this.isHiddenForCurrentVisit = true;

		if (this.tooltipElement) {
			hideOverlay(this.tooltipElement);
			tooltipClosed();
			this.tooltipElement.classList.remove('show');
			this.tooltipElement.classList.add('hide');
			// Why? - https://github.com/public-ui/kolibri/issues/10471
			this.tooltipElement.addEventListener(
				'animationend',
				(): void => {
					// double-check if tooltip is still hidden at animation's end
					if (this.tooltipElement?.classList.contains('hide')) {
						// remove element style property from showTooltip (required in gecko browsers)
						this.tooltipElement.style.removeProperty('display');
					}
				},
				{ once: true },
			);

			if (this.cleanupAutoPositioning) {
				this.cleanupAutoPositioning();
				this.cleanupAutoPositioning = undefined;
			}
		}
		getDocument().removeEventListener('keydown', this.hideTooltipByEscape);
	}

	public setTooltipElementRef = (el?: HTMLElement): void => {
		this.tooltipElement = el;
		if (this.tooltipElement) {
			this.addListeners(this.tooltipElement);
		}
	};

	public destroy(): void {
		clearTimeout(this.overFocusTimeout);

		if (this.previousSibling) {
			this.removeListeners(this.previousSibling);
			this.previousSibling = undefined;
		}
		if (this.tooltipElement) {
			this.removeListeners(this.tooltipElement);
		}
		if (this.cleanupAutoPositioning) {
			this.cleanupAutoPositioning();
			this.cleanupAutoPositioning = undefined;
		}
		getDocument().removeEventListener('keydown', this.hideTooltipByEscape);
	}

	private isNewVisit(): boolean {
		return !this.hasMouseIn && !this.hasFocusIn;
	}

	private resetHideFlag(): void {
		if (this.isNewVisit()) {
			this.isHiddenForCurrentVisit = false;
		}
	}

	private async alignTooltip(): Promise<void> {
		if (this.tooltipElement && this.previousSibling) {
			await alignFloatingElements({
				align: this.getRenderProp('align'),
				arrowElement: this.tooltipElement.querySelector('.kol-tooltip__arrow') as HTMLElement,
				floatingElement: this.tooltipElement,
				referenceElement: this.previousSibling,
			});
		}
	}

	private showTooltip(): void {
		if (this.isHiddenForCurrentVisit) {
			return;
		}
		if (this.previousSibling && this.tooltipElement) {
			showOverlay(this.tooltipElement);
			tooltipOpened();
			this.tooltipElement.classList.remove('hide');
			this.tooltipElement.classList.add('show');
			this.tooltipElement.style.setProperty('display', 'block');
			// Not `once`: the KoliBri `keydown` event of a form field reaches the document before the native
			// Escape. `hideTooltip()` removes the listener.
			getDocument().addEventListener('keydown', this.hideTooltipByEscape);

			const target = this.previousSibling;
			const tooltipEl = this.tooltipElement;
			this.cleanupAutoPositioning = autoUpdate(target, tooltipEl, () => {
				void this.alignTooltip();
			});
		}
	}

	private showOrHideTooltip(): void {
		clearTimeout(this.overFocusTimeout);
		this.overFocusTimeout = setTimeout(() => {
			if (this.hasMouseIn || this.hasFocusIn) {
				this.showTooltip();
			} else {
				this.hideTooltip();
			}
		}, 300);
	}

	private hideTooltipByEscape = (event: KeyboardEvent): void => {
		if (event.key === 'Escape') {
			event.stopPropagation();
			event.preventDefault();
			this.hideTooltip();
		}
	};

	private handleMouseEnter = (): void => {
		const isNewVisit = this.isNewVisit();
		this.hasMouseIn = true;
		if (isNewVisit) {
			this.isHiddenForCurrentVisit = false;
		}
		this.showOrHideTooltip();
	};

	private handleMouseLeave = (): void => {
		this.hasMouseIn = false;
		this.resetHideFlag();
		this.showOrHideTooltip();
	};

	private handleFocusIn = (): void => {
		const isNewVisit = this.isNewVisit();
		this.hasFocusIn = true;
		if (isNewVisit) {
			this.isHiddenForCurrentVisit = false;
		}
		this.showOrHideTooltip();
	};

	private handleFocusOut = (): void => {
		this.hasFocusIn = false;
		this.resetHideFlag();
		this.showOrHideTooltip();
	};

	private addListeners(el: HTMLElement): void {
		el.addEventListener('mouseover', this.handleMouseEnter);
		el.addEventListener('mouseout', this.handleMouseLeave);
		el.addEventListener('focusin', this.handleFocusIn);
		el.addEventListener('focusout', this.handleFocusOut);
	}

	private removeListeners(el: HTMLElement): void {
		el.removeEventListener('mouseover', this.handleMouseEnter);
		el.removeEventListener('mouseout', this.handleMouseLeave);
		el.removeEventListener('focusin', this.handleFocusIn);
		el.removeEventListener('focusout', this.handleFocusOut);
	}
}
