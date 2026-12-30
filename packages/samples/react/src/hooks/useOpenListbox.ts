import type { RefObject } from 'react';
import { useEffect } from 'react';

/** Upper bound of animation frames, about ten seconds at 60 Hz. */
const MAX_FRAMES = 600;

type OpenListboxSelectors = {
	/** The element a click on the toggle focuses while the listbox is open. */
	focus: string;
	listbox: string;
	toggle: string;
};

/**
 * Opens the listbox of a field and holds the state a user's click produces – listbox visible, focus
 * inside the field – so the visual tests photograph one stable state.
 *
 * KoliBri renders the shadow DOM while the host is still `visibility: hidden` (until the theme is
 * applied). In that phase a click on the toggle opens the listbox, but `focus()` has no effect and
 * the focus does not follow when the host becomes visible. The hook therefore checks once per frame
 * and stops only when the listbox is visible and the focus element matches `:focus`.
 */
export const useOpenListbox = (ref: RefObject<HTMLElement | null>, enabled: boolean, selectors: OpenListboxSelectors): void => {
	const { focus, listbox, toggle } = selectors;

	useEffect(() => {
		if (!enabled) {
			return;
		}
		let frame = 0;
		let handle = 0;
		const step = (): void => {
			const root = ref.current?.shadowRoot;
			if (!root?.querySelector(listbox)?.checkVisibility()) {
				root?.querySelector<HTMLElement>(toggle)?.click();
			} else {
				const focusElement = root.querySelector<HTMLElement>(focus);
				if (!focusElement || focusElement.matches(':focus')) {
					return;
				}
				focusElement.focus();
			}
			if (frame++ < MAX_FRAMES) {
				handle = requestAnimationFrame(step);
			}
		};
		step();
		return () => cancelAnimationFrame(handle);
	}, [enabled, focus, listbox, ref, toggle]);
};
