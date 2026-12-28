import type { SimpleProp } from '../helpers/factory';
import { createPropDefinition } from '../helpers/factory';
import { isEnumOption, normalizeString } from '../helpers/normalizers';

export const inputDateTypeOptions = ['date', 'datetime-local', 'month', 'time', 'week'] as const;
/**
 * Defines the type of the input-date component.
 */
export type InputDateTypePropType = (typeof inputDateTypeOptions)[number];

/** Props of the date input the date props depend on: the raw `_type` and `_step` of the element. */
export type InputDateDeps = {
	type?: InputDateTypePropType | string;
	step?: number | string;
};

/**
 * Type prop of the date input
 *
 * Description:
 * The native input type: `'date'`, `'datetime-local'`, `'month'`, `'time'` or `'week'`. It also
 * decides which ISO 8601 format the value, the minimum and the maximum have.
 */
export type DateTypeProp = SimpleProp<'type', InputDateTypePropType>;

function normalizeInputDateType(value: unknown): InputDateTypePropType {
	const str = normalizeString(value);
	if (isEnumOption(str, inputDateTypeOptions)) {
		return str;
	}
	throw new Error(`Invalid input date type: ${str}`);
}

export const dateTypeProp = createPropDefinition<DateTypeProp>('type', 'date', normalizeInputDateType);
