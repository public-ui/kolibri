import { dispatchHostEvent, KolEvent } from './events';

export type HostEventsOptions = {
	/** While it returns `true`, the host emits no `click` and no focus events, like a native `disabled` control. */
	isDisabled?: () => boolean;
	/** Called when the focus leaves the host, before `blur` is emitted. */
	onBeforeBlur?: () => void;
	/** Called after `blur` was emitted at the host; receives the native event. */
	onBlur?: (event: FocusEvent) => void;
	/** Called for each `click`, key, mouse or pointer event of an operated control before it leaves the shadow root. */
	onControlEvent?: (event: Event) => void;
	/** Called after `focus` was emitted at the host; receives the native event. */
	onFocus?: (event: FocusEvent) => void;
	/** Native events of inner controls that do not leave the shadow root on their own, but which the native counterpart has. */
	relayed?: readonly string[];
	/** Native events of inner controls that the native counterpart does not have. */
	silenced?: readonly string[];
};

export type HostEvents = {
	/** Whether the focus is inside the host, as seen from outside. */
	hasFocus: () => boolean;
};

/** Events of editable controls; components that stand for something else than a field do not have them. */
export const FIELD_EVENTS = [
	'beforeinput',
	'change',
	'compositionend',
	'compositionstart',
	'compositionupdate',
	'copy',
	'cut',
	'input',
	'paste',
	'select',
] as const;

/**
 * The events an operated control causes. `mouseover` and `mouseout` are left out: they describe the pointer entering
 * and leaving the host, whichever element it does so over.
 */
const CONTROL_EVENTS = [
	'auxclick',
	'click',
	'contextmenu',
	'dblclick',
	'keydown',
	'keypress',
	'keyup',
	'mousedown',
	'mousemove',
	'mouseup',
	'pointercancel',
	'pointerdown',
	'pointermove',
	'pointerup',
	'touchcancel',
	'touchend',
	'touchmove',
	'touchstart',
	'wheel',
];

/**
 * The browser waits for non-passive listeners before it scrolls, and a passive listener cannot
 * `preventDefault` the event it receives. `click` and `keydown` stay non-passive for exactly that
 * reason: `onControlEvent` forwards them via `dispatchHostEvent`, whose host event carries the
 * user's `preventDefault` back onto the native event. Every other control event only stops
 * propagation, which works for passive listeners as well.
 */
const NON_PASSIVE_EVENTS = ['click', 'keydown'];

const OPERABLE_SELECTOR = [
	'a',
	'button',
	'input',
	'select',
	'summary',
	'textarea',
	'[contenteditable]',
	'[role="button"]',
	'[role="checkbox"]',
	'[role="combobox"]',
	'[role="link"]',
	'[role="menuitem"]',
	'[role="option"]',
	'[role="radio"]',
	'[role="switch"]',
	'[role="tab"]',
	'[role="treeitem"]',
].join(',');

const NO_OPTIONS: HostEventsOptions = {};

/** Listens on the shadow root of one host. Slotted content is not inside it and passes through untouched. */
class HostEventsController implements HostEvents {
	private options: HostEventsOptions = NO_OPTIONS;
	/** Whether the host has the focus as seen from outside. */
	private focused = false;
	/** Whether the last `focus` or `blur` was emitted; the native `focusin` or `focusout` that follows it shares its fate. */
	private emitted = false;
	/** Where the focus came from when a hidden control took it first. */
	private origin: EventTarget | null = null;
	/**
	 * The clicks on enabled, visible controls. The state counts from before the handlers of the control run: they may
	 * disable or remove it.
	 */
	private readonly countedClicks = new WeakSet<Event>();

	public constructor(
		private readonly host: HTMLElement,
		private readonly root: ShadowRoot,
	) {
		['blur', 'focus'].forEach((type) => root.addEventListener(type, this.handleFocusCapture, { capture: true }));
		['focusin', 'focusout'].forEach((type) => root.addEventListener(type, this.handleFocusBubble));
		root.addEventListener('click', this.handleClickCapture, { capture: true });
		CONTROL_EVENTS.forEach((type) => root.addEventListener(type, this.handleControlEvent, { passive: !NON_PASSIVE_EVENTS.includes(type) }));
	}

	public connect(options: HostEventsOptions): void {
		this.options.silenced?.forEach((type) => this.root.removeEventListener(type, this.handleSilenced));
		this.options.relayed?.forEach((type) => this.root.removeEventListener(type, this.handleRelayed, { capture: true }));
		this.options = options;
		options.silenced?.forEach((type) => this.root.addEventListener(type, this.handleSilenced));
		options.relayed?.forEach((type) => this.root.addEventListener(type, this.handleRelayed, { capture: true }));
		this.focused = false;
	}

	public hasFocus(): boolean {
		return this.focused;
	}

	private isInside(target: EventTarget | null): boolean {
		return target instanceof Node && this.root.contains(target);
	}

	/** Also holds for an element that was removed during the event; slotted content comes through a slot of the shadow root. */
	private isFromInside(event: Event): boolean {
		const path = event.composedPath();
		return !path.slice(0, path.indexOf(this.root)).some((target) => target instanceof HTMLSlotElement && this.isInside(target));
	}

	/** The control an event belongs to; a nested web component decides about its events itself. */
	private getControl(target: Element): Element | null {
		return target.shadowRoot ? target : target.closest(OPERABLE_SELECTOR);
	}

	private isHidden(target: Element): boolean {
		return Boolean(this.getControl(target)?.closest('[aria-hidden="true"]'));
	}

	private isDisabled(): boolean {
		return this.options.isDisabled?.() === true;
	}

	/**
	 * `focus` and `blur` do not bubble, so the shadow root sees them only before the inner element does. Handling them at
	 * the inner element lets the listeners of the component there run first and still ends the event before the host.
	 */
	private readonly handleFocusCapture = (event: Event): void => {
		if (this.isInside(event.target)) {
			event.target!.addEventListener(event.type, this.handleFocusChange as EventListener, { once: true });
		}
	};

	private readonly handleFocusChange = (event: FocusEvent): void => {
		event.stopPropagation();
		if (event.type === 'focus') {
			this.emitted = this.handleFocusGain(event);
		} else {
			this.emitted = this.handleFocusLoss(event);
		}
	};

	private handleFocusGain(event: FocusEvent): boolean {
		const { relatedTarget } = event;
		const isInnerMove = this.isInside(relatedTarget);
		if (this.focused && (isInnerMove || relatedTarget === null)) {
			return false;
		}
		if (this.isDisabled() || this.isHidden(event.target as Element)) {
			this.origin = isInnerMove ? this.origin : relatedTarget;
			return false;
		}
		this.focused = true;
		const init = { relatedTarget: isInnerMove ? this.origin : relatedTarget };
		dispatchHostEvent(this.host, KolEvent.focus, null, undefined, init as EventInit);
		if (isInnerMove) {
			// The browser does not send the native `focusin` out of the shadow root when both elements are inside.
			this.host.dispatchEvent(new FocusEvent('focusin', { ...init, bubbles: true, composed: true }));
		}
		this.options.onFocus?.(event);
		return true;
	}

	private handleFocusLoss(event: FocusEvent): boolean {
		if (!this.focused || this.isInside(event.relatedTarget)) {
			return false;
		}
		this.focused = false;
		if (this.isDisabled()) {
			return false;
		}
		this.options.onBeforeBlur?.();
		dispatchHostEvent(this.host, KolEvent.blur, null, undefined, { relatedTarget: event.relatedTarget } as EventInit);
		this.options.onBlur?.(event);
		return true;
	}

	private readonly handleFocusBubble = (event: Event): void => {
		if (this.isFromInside(event) && !this.emitted) {
			event.stopPropagation();
		}
	};

	private readonly handleClickCapture = (event: Event): void => {
		if (this.isFromInside(event) && this.isClickable(event.target as Element)) {
			this.countedClicks.add(event);
		}
	};

	/** Hidden controls are silent; a `click` counts only on an enabled control. */
	private readonly handleControlEvent = (event: Event): void => {
		if (!this.isFromInside(event)) {
			return;
		}
		const target = event.target as Element;
		if (event.type === 'click' ? !this.countedClicks.has(event) : this.isHidden(target)) {
			event.stopPropagation();
			return;
		}
		if (this.getControl(target) !== null) {
			this.options.onControlEvent?.(event);
		}
		// `setEventTarget` sets the inner element for the `_on` callbacks; outside, the host is the target.
		Reflect.deleteProperty(event, 'target');
	};

	private isClickable(target: Element): boolean {
		const control = this.getControl(target);
		return (
			control !== null && !this.isHidden(target) && !this.isDisabled() && control.getAttribute('aria-disabled') !== 'true' && !control.matches(':disabled')
		);
	}

	private readonly handleSilenced = (event: Event): void => {
		if (this.isFromInside(event) && this.getControl(event.target as Element) !== null) {
			event.stopPropagation();
		}
	};

	private readonly handleRelayed = (event: Event): void => {
		if (event.composed || !this.isInside(event.target) || this.isHidden(event.target as Element)) {
			return;
		}
		const relayed = new Event(event.type, { bubbles: event.bubbles, cancelable: event.cancelable });
		if (!this.host.dispatchEvent(relayed)) {
			event.preventDefault();
		}
	};
}

const controllers = new WeakMap<HTMLElement, HostEventsController>();

/**
 * Makes the host of an interactive component emit events like the native element it stands for (ADR-021): one `focus`
 * and `blur` per visit, one `click` per operated control, no events of `aria-hidden` controls. The component values are
 * added by the handlers of the component through `dispatchHostEvent`.
 *
 * Call from `connectedCallback`: a reconnected host keeps its listeners and starts without the focus.
 */
export const connectHostEvents = (host: HTMLElement | undefined, options: HostEventsOptions = NO_OPTIONS): HostEvents | undefined => {
	const root = host?.shadowRoot;
	if (!host || !root || typeof FocusEvent === 'undefined') {
		return undefined;
	}
	let controller = controllers.get(host);
	if (!controller) {
		controller = new HostEventsController(host, root);
		controllers.set(host, controller);
	}
	controller.connect(options);
	return controller;
};
