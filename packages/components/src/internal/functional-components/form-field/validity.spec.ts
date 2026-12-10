import { describe, expect, it } from '@jest/globals';

import { getValiditySnapshot } from './validity';

describe('getValiditySnapshot', () => {
	it('returns undefined without a native control', () => {
		expect(getValiditySnapshot(undefined)).toBeUndefined();
	});

	it('reads the validity flags of the native control as a plain snapshot', () => {
		const control = {
			validity: {
				badInput: true,
				customError: false,
				patternMismatch: false,
				rangeOverflow: false,
				rangeUnderflow: false,
				stepMismatch: false,
				tooLong: false,
				tooShort: false,
				typeMismatch: false,
				valid: false,
				valueMissing: false,
			},
		} as HTMLInputElement;

		expect(getValiditySnapshot(control)).toEqual({
			badInput: true,
			customError: false,
			patternMismatch: false,
			rangeOverflow: false,
			rangeUnderflow: false,
			stepMismatch: false,
			tooLong: false,
			tooShort: false,
			typeMismatch: false,
			valid: false,
			valueMissing: false,
		});
	});

	it('reads the flags although they sit on the prototype of the live validity state', () => {
		const control = { validity: Object.create({ badInput: true, valid: false }) as ValidityState } as HTMLInputElement;

		expect(getValiditySnapshot(control)?.badInput).toBe(true);
		expect(getValiditySnapshot(control)?.valid).toBe(false);
	});

	it('does not follow a later change of the live validity state', () => {
		const validity = { badInput: false, valid: true };
		const control = { validity: validity as ValidityState } as HTMLInputElement;
		const snapshot = getValiditySnapshot(control);

		validity.badInput = true;

		expect(snapshot?.badInput).toBe(false);
	});
});
