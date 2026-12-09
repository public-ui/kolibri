import type { ValidityStateSnapshot } from '../../../schema';

/** The native controls whose validity state the form fields expose to the application. */
type NativeFormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/**
 * Reads the validity state of the native control as a plain snapshot. The flags of the live
 * `ValidityState` sit on its prototype, so they are copied key by key. The snapshot is
 * `undefined` while the control is not rendered, e.g. before the first render.
 */
export const getValiditySnapshot = (nativeControl?: NativeFormControl): ValidityStateSnapshot | undefined =>
	nativeControl
		? {
				badInput: nativeControl.validity.badInput,
				customError: nativeControl.validity.customError,
				patternMismatch: nativeControl.validity.patternMismatch,
				rangeOverflow: nativeControl.validity.rangeOverflow,
				rangeUnderflow: nativeControl.validity.rangeUnderflow,
				stepMismatch: nativeControl.validity.stepMismatch,
				tooLong: nativeControl.validity.tooLong,
				tooShort: nativeControl.validity.tooShort,
				typeMismatch: nativeControl.validity.typeMismatch,
				valid: nativeControl.validity.valid,
				valueMissing: nativeControl.validity.valueMissing,
			}
		: undefined;
