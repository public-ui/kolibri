import { KolAlert, KolButton, KolDialog, KolForm, KolInputText } from '@public-ui/react-v19';
import type { FC } from 'react';
import React, { useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { SampleBlock } from '../SampleBlock';
import { SampleDescription } from '../SampleDescription';

export const FormResult: FC = () => {
	const dialogRef = useRef<HTMLKolDialogElement>(null);
	const [searchParams] = useSearchParams();
	/**
	 * The `submitted` query parameter renders the route in the failed-submit state, so the visual
	 * tests capture the error alert; the plain route keeps the alerts as the result of a submit.
	 */
	const submitted = searchParams.get('submitted') === 'true';
	const [value, setValue] = useState('');
	const [submittedValue, setSubmittedValue] = useState<string | null>(() => (submitted ? '' : null));

	/**
	 * Submitting a value succeeds; an empty input is treated as invalid to show the error variant of
	 * the result alert.
	 */
	const handleSubmit = () => {
		setSubmittedValue(value);
	};

	/**
	 * KolForm suppresses the native reset, so the dialog asks for confirmation before the field is
	 * cleared.
	 */
	const handleReset = () => {
		void dialogRef.current?.showModal();
	};

	const clearInput = () => {
		setValue('');
		setSubmittedValue(null);
		void dialogRef.current?.closeModal();
	};

	return (
		<>
			<SampleDescription>
				<p>
					This sample shows a form with an empty input field. Submitting a value shows a success alert, submitting without a value shows an error alert — both
					rendered above the input field. Reset asks for confirmation in a dialog before the input is cleared.
				</p>
			</SampleDescription>

			<SampleBlock id="form-result" className="grid gap-2">
				<KolForm
					className="w-full"
					_requiredText={false}
					_on={{
						onSubmit: handleSubmit,
						onReset: handleReset,
					}}
				>
					<div className="flex flex-col gap-2">
						{submittedValue !== null &&
							(submittedValue.length > 0 ? (
								<KolAlert _alert _label="Successfully saved" _type="success" _variant="card">
									The data has been saved.
								</KolAlert>
							) : (
								<KolAlert _alert _label="Saving failed" _type="error" _variant="card">
									Please enter a value before saving.
								</KolAlert>
							))}
						<KolInputText id="first-name" _label="First name" _value={value} _on={{ onChange: (_, value) => setValue(String(value ?? '')) }} />
						<div className="flex flex-wrap gap-2">
							<KolButton _label="Save" _type="submit" _variant="primary" />
							<KolButton _label="Reset" _type="reset" _variant="tertiary" />
						</div>
					</div>
				</KolForm>

				<KolDialog ref={dialogRef} _label="Reset input" _variant="card" _width="30%">
					<p className="mt-0">Do you really want to clear your input?</p>
					<div className="flex flex-wrap gap-2">
						<KolButton _label="Yes, clear" _on={{ onClick: clearInput }} _variant="primary" />
						<KolButton _label="No" _on={{ onClick: () => void dialogRef.current?.closeModal() }} _variant="tertiary" />
					</div>
				</KolDialog>
			</SampleBlock>
		</>
	);
};
