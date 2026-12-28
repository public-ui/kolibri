/** `KolInputCheckbox` reports its `_value` (`true` by default) when checked and `null` when unchecked. */
export function isChecked(value: unknown): boolean {
	return value !== null && value !== undefined && value !== false;
}
