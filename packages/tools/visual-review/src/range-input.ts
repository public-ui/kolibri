/**
 * Callbacks of a controlled `KolInputRange`. Its slider and its number field both report through
 * `onInput`; the number field reports every keystroke (an empty field as `NaN`) and the component
 * keeps the typed text only as long as `_value` stays unchanged. The page therefore takes the slider
 * on `onInput`, the number field on `onChange`, and only finite values clamped to `min`…`max`.
 */
export function rangeInputCallbacks(min: number, max: number, apply: (value: number) => void) {
	const accept = (value: unknown) => {
		const next = Number(value);
		if (Number.isFinite(next)) apply(Math.min(max, Math.max(min, next)));
	};
	return {
		onChange: (_event: Event, value: unknown) => accept(value),
		onInput: (event: Event, value: unknown) => {
			if ((event.target as HTMLInputElement | null)?.type === 'range') accept(value);
		},
	};
}
