import type { FC, JSX } from 'react';
import { useRef, useState } from 'react';
import { useForm, type Control, type FieldErrors, type RegisterOptions } from 'react-hook-form';

import type { ErrorListPropType } from '@public-ui/components';
import { KolButton, KolDialog, KolForm, KolTableStateful } from '@public-ui/react';
import {
	KolInputCheckboxController,
	KolInputDateController,
	KolInputEmailController,
	KolInputFileController,
	KolInputNumberController,
	KolInputPasswordController,
	KolInputRadioController,
	KolInputRangeController,
	KolInputTextController,
	KolSelectController,
	KolTextareaController,
} from '@public-ui/react-hook-form-adapter';

import { createDialogRows, FIELDS, type DialogRow, type Field } from '../shared/model';

/**
 * Translates a shared field definition into React Hook Form validation rules. The RHF
 * adapter forwards the messages to the KoliBri inputs, so no error state is managed here.
 */
const fieldToRules = (field: Field): RegisterOptions => {
	const rules: RegisterOptions = {};
	if ('required' in field && field.required) {
		rules.required = `${field.label} is required.`;
	}
	if ('minLength' in field && field.minLength) {
		rules.minLength = { value: field.minLength, message: `${field.label} must contain at least ${field.minLength} characters.` };
	}
	if (field.kind === 'email') {
		rules.pattern = { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: `${field.label} must be a valid email address.` };
	}
	if (field.kind === 'text' && field.pattern) {
		rules.pattern = { value: new RegExp(field.pattern), message: field.patternMessage ?? `${field.label} has an invalid format.` };
	}
	if (field.kind === 'number') {
		if (typeof field.min === 'number') {
			rules.min = { value: field.min, message: `${field.label} must be ${field.min} or greater.` };
		}
		if (typeof field.max === 'number') {
			rules.max = { value: field.max, message: `${field.label} must be ${field.max} or less.` };
		}
	}
	return rules;
};

type FormValues = Record<string, string | number | boolean>;

const renderField = (field: Field, control: Control<FormValues>): JSX.Element => {
	const id = `field-${field.name}`;
	const commonProps = {
		_hint: field.hint,
		_id: id,
		id,
		_label: field.label,
		_required: field.required,
		control,
		rules: fieldToRules(field),
	};

	switch (field.kind) {
		case 'checkbox':
			return <KolInputCheckboxController {...commonProps} name={field.name} />;
		case 'date':
			return <KolInputDateController {...commonProps} name={field.name} />;
		case 'email':
			return <KolInputEmailController {...commonProps} name={field.name} />;
		case 'file':
			return <KolInputFileController {...commonProps} name={field.name} />;
		case 'number':
			return <KolInputNumberController {...commonProps} _max={field.max} _min={field.min} name={field.name} />;
		case 'password':
			return <KolInputPasswordController {...commonProps} name={field.name} />;
		case 'radio':
			return <KolInputRadioController {...commonProps} _options={field.options} name={field.name} />;
		case 'range':
			return <KolInputRangeController {...commonProps} _max={field.max} _min={field.min} _step={field.step} name={field.name} />;
		case 'select':
			return <KolSelectController {...commonProps} _options={field.options} name={field.name} />;
		case 'text':
			return <KolInputTextController {...commonProps} name={field.name} />;
		case 'textarea':
			return <KolTextareaController {...commonProps} _rows={field.rows} name={field.name} />;
	}
};

const TABLE_HEADERS = {
	horizontal: [
		[
			{ key: 'label', label: 'Field' },
			{ key: 'value', label: 'Value' },
		],
	],
};

export const ContactFormSection: FC = () => {
	const { control, handleSubmit } = useForm<FormValues>({ defaultValues: { priority: 5 } });
	const dialogRef = useRef<HTMLKolDialogElement>(null);
	const formRef = useRef<HTMLKolFormElement>(null);
	const [errorList, setErrorList] = useState<ErrorListPropType[]>([]);
	const [dialogRows, setDialogRows] = useState<DialogRow[]>([]);

	const onValid = (data: FormValues) => {
		const attachment = data.attachment as unknown as FileList | undefined;
		setDialogRows(createDialogRows({ ...data, attachment: attachment?.[0]?.name ?? '' }));
		setErrorList([]);
		void dialogRef.current?.openModal();
	};

	const onInvalid = (errors: FieldErrors<FormValues>) => {
		setErrorList(
			FIELDS.map((field) => ({ field, message: errors[field.name as keyof FormValues]?.message }))
				.filter((entry): entry is { field: Field; message: string } => typeof entry.message === 'string')
				.map((entry) => ({ message: entry.message, selector: `#field-${entry.field.name}` })),
		);
		// Move the focus to the error list, like the KoliBri form sample does.
		void formRef.current?.focusErrorList?.();
		// Move the focus to the error list, like the KoliBri form sample does.
		void formRef.current?.focusErrorList?.();
	};

	return (
		<section className="app-section app-container" id="form">
			<h2 className="app-section-title">{'Contact form'}</h2>
			<p className="app-section-intro">
				{'Every field is a real KoliBri component. Submitting validates all fields, shows an accessible error list and opens the confirmation dialog.'}
			</p>
			<div className="app-form-panel">
				<KolForm
					ref={formRef}
					_errorList={errorList}
					_on={{
						onSubmit: (event: Event) => {
							void handleSubmit(onValid, onInvalid)(event as unknown as Parameters<ReturnType<typeof handleSubmit>>[0]);
						},
					}}
				>
					<div className="app-form-grid">
						{FIELDS.map((field, index) => (
							<div className={index >= 12 ? 'app-form-wide' : undefined} key={field.name}>
								{renderField(field, control)}
							</div>
						))}
					</div>
					<div className="app-form-actions">
						<KolButton _label="Send message" _type="submit" _variant="primary" />
						<KolButton _label="Reset form" _type="reset" _variant="secondary" />
					</div>
				</KolForm>
			</div>
			<KolDialog _label="Submitted data" _variant="card" _width="42rem" ref={dialogRef}>
				<div className="app-dialog-body">
					<KolTableStateful _data={dialogRows} _headers={TABLE_HEADERS} _label="Submitted data" />
					<KolButton _label="Close" _on={{ onClick: () => void dialogRef.current?.close() }} _variant="primary" />
				</div>
			</KolDialog>
		</section>
	);
};
