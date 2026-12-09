/**
 * A plain-object snapshot of the native `ValidityState` of a form control. Unlike the live
 * `ValidityState` of the control, a snapshot never changes afterwards.
 */
export type ValidityStateSnapshot = {
	badInput: boolean;
	customError: boolean;
	patternMismatch: boolean;
	rangeOverflow: boolean;
	rangeUnderflow: boolean;
	stepMismatch: boolean;
	tooLong: boolean;
	tooShort: boolean;
	typeMismatch: boolean;
	valid: boolean;
	valueMissing: boolean;
};
