import { setEventTarget } from '../schema';

enum KolEvent {
	blur = 'blur',
	cancel = 'cancel',
	change = 'change',
	changeHeaderCells = 'changeheadercells',
	changePage = 'changepage',
	changePageSize = 'changepagesize',
	click = 'click',
	close = 'close',
	create = 'create',
	error = 'error',
	focus = 'focus',
	input = 'input',
	keydown = 'keydown',
	load = 'load',
	mousedown = 'mousedown',
	reset = 'reset',
	select = 'select',
	selectionChange = 'selectionchange',
	sortChange = 'sortchange',
	sort = 'sort',
	submit = 'submit',
	toggle = 'toggle',
}

type NativeEventDefinition = EventInit & {
	/** Name of the native event class, looked up at runtime because not every environment has all of them. */
	constructorName: string;
};

/** The class and the propagation the browser uses for each native event KoliBri emits itself. */
const NATIVE_EVENTS = {
	[KolEvent.blur]: { constructorName: 'FocusEvent', bubbles: false, cancelable: false, composed: true },
	[KolEvent.cancel]: { constructorName: 'Event', bubbles: false, cancelable: true, composed: false },
	[KolEvent.change]: { constructorName: 'Event', bubbles: true, cancelable: false, composed: false },
	[KolEvent.click]: { constructorName: 'PointerEvent', bubbles: true, cancelable: true, composed: true },
	[KolEvent.close]: { constructorName: 'Event', bubbles: false, cancelable: false, composed: false },
	[KolEvent.error]: { constructorName: 'Event', bubbles: false, cancelable: false, composed: false },
	[KolEvent.focus]: { constructorName: 'FocusEvent', bubbles: false, cancelable: false, composed: true },
	[KolEvent.input]: { constructorName: 'InputEvent', bubbles: true, cancelable: false, composed: true },
	[KolEvent.keydown]: { constructorName: 'KeyboardEvent', bubbles: true, cancelable: true, composed: true },
	[KolEvent.load]: { constructorName: 'Event', bubbles: false, cancelable: false, composed: false },
	[KolEvent.mousedown]: { constructorName: 'MouseEvent', bubbles: true, cancelable: true, composed: true },
	[KolEvent.reset]: { constructorName: 'Event', bubbles: true, cancelable: true, composed: false },
	[KolEvent.submit]: { constructorName: 'SubmitEvent', bubbles: true, cancelable: true, composed: false },
	[KolEvent.toggle]: { constructorName: 'ToggleEvent', bubbles: false, cancelable: false, composed: false },
} satisfies Partial<Record<KolEvent, NativeEventDefinition>>;

type NativeKolEvent = keyof typeof NATIVE_EVENTS;

type EventConstructor = new (type: string, init?: EventInit) => Event;

/** `detail` exists on UI events only and is numeric there, so the component value is defined on the instance. */
const withDetail = <T>(event: Event, detail: T | null): Event => Object.defineProperty(event, 'detail', { configurable: true, value: detail });

/**
 * Creates an event of the native type with the component value in `detail`. An event of the same type passed as
 * `native` serves as the init dictionary, so its data (`key`, `relatedTarget`, coordinates …) is taken over.
 */
function createHostEvent<T>(type: NativeKolEvent, detail: T | null = null, native?: Event, init?: EventInit): Event {
	const { constructorName, ...defaults } = NATIVE_EVENTS[type];
	if (native?.type === type) {
		return withDetail(new (native.constructor as EventConstructor)(type, native), detail);
	}
	const NativeEvent = ((globalThis as Record<string, unknown>)[constructorName] as EventConstructor | undefined) ?? Event;
	return withDetail(new NativeEvent(type, { ...defaults, ...init }), detail);
}

/**
 * Emits the event a native element in place of the component would emit. The triggering event ends here: it does not
 * leave the shadow root when it has the same type, and preventing the host event prevents its default action.
 *
 * @returns `false` when the event was prevented, by a listener or beforehand by an `_on` callback.
 */
function dispatchHostEvent<T>(host: EventTarget, type: NativeKolEvent, detail?: T | null, native?: Event, init?: EventInit): boolean {
	const event = createHostEvent(type, detail, native, init);
	if (native?.type === type) {
		native.stopPropagation();
		if (native.defaultPrevented) {
			event.preventDefault();
		}
	}
	host.dispatchEvent(event);
	if (event.defaultPrevented) {
		native?.preventDefault();
	}
	return !event.defaultPrevented;
}

/**
 * Lets the native `keydown` itself arrive at the host, and calls the callback after the listeners there. A copy will
 * not do: WebKit runs the default action of untrusted key events too, so each Tab would move the focus twice.
 */
function passKeyDown(host: EventTarget, native: KeyboardEvent, callback: (event: KeyboardEvent) => void): void {
	const { target } = native;
	withDetail(native, null);
	host.addEventListener(
		KolEvent.keydown,
		(event) => {
			if (event === native) {
				setEventTarget(event, target as HTMLElement);
				callback(native);
				Reflect.deleteProperty(event, 'target');
			}
		},
		{ once: true },
	);
}

/** Emits a KoliBri event that has no native counterpart, e.g. `changepage` or the `close` of an alert. */
function dispatchDomEvent<T>(target: EventTarget, event: KolEvent, detail?: T): boolean {
	return target.dispatchEvent(new CustomEvent<T | null>(event, { bubbles: true, cancelable: true, composed: true, detail: detail ?? null }));
}

/**
 * Creates the event for a value change without a DOM event of its own, e.g. clicking a clear button. The event is
 * never dispatched: consumers receive it as the `event` argument of `_on.onInput` / `_on.onChange`, so `target` and
 * `currentTarget` are patched to the interactive element - an undispatched event would report `null` there.
 */
function createEventWithTarget<T>(event: NativeKolEvent, detail: T | null = null, target?: EventTarget | null): Event {
	const hostEvent = createHostEvent<T>(event, detail);

	if (target) {
		Object.defineProperty(hostEvent, 'target', { value: target });
		Object.defineProperty(hostEvent, 'currentTarget', { value: target });
	}

	return hostEvent;
}

export { createEventWithTarget, dispatchDomEvent, dispatchHostEvent, KolEvent, passKeyDown };
