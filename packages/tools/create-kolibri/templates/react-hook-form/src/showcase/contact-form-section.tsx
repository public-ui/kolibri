import { zodResolver } from '@hookform/resolvers/zod';
import type { FC, JSX } from 'react';
import { useRef, useState } from 'react';
import { useForm, type Control, type FieldErrors } from 'react-hook-form';
import { z } from 'zod';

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

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Builds one Zod schema per shared field definition. `zodResolver` runs the whole schema on
 * submit; the RHF adapter forwards every message to the KoliBri input automatically.
 */
const fieldToSchema = (field: Field): z.ZodTypeAny => {
	const label = field.label;
	const requiredMessage = `${label} is required.`;
	const requiredString = () => z.string({ required_error: requiredMessage }).min(1, requiredMessage);

	switch (field.kind) {
		case 'checkbox':
			return field.required ? z.boolean({ required_error: requiredMessage }).refine((value) => value, requiredMessage) : z.boolean().optional();
		case 'file':
			return z.string().optional();
		case 'number': {
			const numberSchema = z
				.number({ invalid_type_error: requiredMessage })
				.refine((value) => typeof field.min !== 'number' || value >= field.min, `${label} must be ${field.min} or greater.`)
				.refine((value) => typeof field.max !== 'number' || value <= field.max, `${label} must be ${field.max} or less.`);
			return z.preprocess((value) => (value === '' || value === null || value === undefined ? undefined : Number(value)), numberSchema);
		}
		case 'password':
			return field.required
				? requiredString().refine(
						(value) => !(field.minLength && value.length < field.minLength),
						`${label} must contain at least ${field.minLength} characters.`,
					)
				: z
						.string()
						.optional()
						.refine(
							(value) => !(field.minLength && typeof value === 'string' && value.length < field.minLength),
							`${label} must contain at least ${field.minLength} characters.`,
						);
		case 'radio':
		case 'select':
			return field.required ? requiredString() : z.string().optional();
		case 'range':
			return z.preprocess((value) => (value === '' || value === null || value === undefined ? field.min : Number(value)), z.number());
		case 'textarea':
			return field.required
				? requiredString().refine(
						(value) => !(field.minLength && value.length < field.minLength),
						`${label} must contain at least ${field.minLength} characters.`,
					)
				: z.string().optional();
		default: {
			let schema: z.ZodTypeAny = field.required ? requiredString() : z.string().optional();
			if ('minLength' in field && field.minLength) {
				const minLength = field.minLength;
				schema = schema.refine((value) => typeof value !== 'string' || value.length >= minLength, `${label} must contain at least ${minLength} characters.`);
			}
			if (field.kind === 'email') {
				schema = schema.refine((value) => typeof value !== 'string' || emailPattern.test(value), `${label} must be a valid email address.`);
			}
			if ('pattern' in field && field.pattern) {
				const pattern = field.pattern;
				schema = schema.refine(
					(value) => typeof value !== 'string' || value === '' || new RegExp(pattern).test(value),
					field.patternMessage ?? `${label} has an invalid format.`,
				);
			}
			return schema;
		}
	}
};

const contactFormSchema = z.object(Object.fromEntries(FIELDS.map((field) => [field.name, fieldToSchema(field)])));

type FormValues = Record<string, string | number | boolean>;

const TABLE_HEADERS = {
	horizontal: [
		[
			{ key: 'label', label: 'Field' },
			{ key: 'value', label: 'Value' },
		],
	],
};

const renderField = (field: Field, control: Control<FormValues>): JSX.Element => {
	const id = `field-${field.name}`;
	const commonProps = {
		_hint: field.hint,
		_id: id,
		id,
		_label: field.label,
		_required: field.required,
		control,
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

export const ContactFormSection: FC = () => {
	const { control, handleSubmit } = useForm<FormValues>({ defaultValues: { priority: 5 }, resolver: zodResolver(contactFormSchema) });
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
				{
					'Every field is a real KoliBri component. Submitting validates all fields against a Zod schema, shows an accessible error list and opens the confirmation dialog.'
				}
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
