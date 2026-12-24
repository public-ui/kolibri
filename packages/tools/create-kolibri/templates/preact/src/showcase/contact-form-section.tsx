import type { JSX } from 'preact';
import { useRef, useState } from 'preact/hooks';

import {
	KolButton,
	KolDialog,
	KolForm,
	KolInputCheckbox,
	KolInputDate,
	KolInputEmail,
	KolInputFile,
	KolInputNumber,
	KolInputPassword,
	KolInputRadio,
	KolInputRange,
	KolInputText,
	KolSelect,
	KolTableStateful,
	KolTextarea,
} from '@public-ui/preact';
import { readFormValues } from '../shared/form-values';
import { createDialogRows, FIELDS, validateForm, type Field, type FieldError } from '../shared/model';

const COMPONENT_BY_KIND = {
	checkbox: KolInputCheckbox,
	date: KolInputDate,
	email: KolInputEmail,
	file: KolInputFile,
	number: KolInputNumber,
	password: KolInputPassword,
	radio: KolInputRadio,
	range: KolInputRange,
	select: KolSelect,
	text: KolInputText,
	textarea: KolTextarea,
} as const;

const TABLE_HEADERS = {
	horizontal: [
		[
			{ key: 'label', label: 'Field' },
			{ key: 'value', label: 'Value' },
		],
	],
};

const renderField = (field: Field): JSX.Element => {
	const id = `field-${field.name}`;
	const props: Record<string, unknown> = {
		_hint: field.hint,
		_id: id,
		id,
		_label: field.label,
		_name: field.name,
		_required: field.required,
		_touched: true,
	};
	switch (field.kind) {
		case 'number':
			props._max = field.max;
			props._min = field.min;
			break;
		case 'radio':
			props._options = field.options;
			break;
		case 'range':
			props._max = field.max;
			props._min = field.min;
			props._step = field.step;
			props._value = field.min;
			break;
		case 'select':
			props._options = field.options;
			break;
		case 'textarea':
			props._rows = field.rows;
			break;
	}

	const FieldComponent = COMPONENT_BY_KIND[field.kind as keyof typeof COMPONENT_BY_KIND] as unknown as (props: Record<string, unknown>) => JSX.Element;
	return <FieldComponent {...props} />;
};

export const ContactFormSection = () => {
	const [errorList, setErrorList] = useState<{ message: string; selector: string }[]>([]);
	const [dialogRows, setDialogRows] = useState<{ label: string; value: string }[]>([]);
	const dialogRef = useRef<HTMLKolDialogElement>(null);

	const onSubmit = () => {
		// The fields are uncontrolled: the values come from the hidden form-associated elements
		// that KoliBri appends when the app registers with `reflectInputValues: true`.
		const kolForm = document.querySelector<HTMLElement>('kol-form');
		if (!kolForm) {
			return;
		}
		const values = readFormValues(kolForm, FIELDS);
		const fieldErrors: FieldError[] = validateForm(values);
		setErrorList(
			fieldErrors.map((error) => ({
				message: error.message,
				selector: `#field-${error.name}`,
			})),
		);
		for (const field of FIELDS) {
			const input = kolForm.querySelector<HTMLElement & { _msg?: unknown }>(`#field-${field.name}`);
			if (input) {
				const error = fieldErrors.find((entry) => entry.name === field.name);
				input._msg = error ? { _type: 'error', _description: error.message } : '';
			}
		}
		if (fieldErrors.length > 0) {
			// Move the focus to the error list, like the KoliBri form sample does.
			void document.querySelector<HTMLKolFormElement>('kol-form')?.focusErrorList?.();
		}
		if (fieldErrors.length === 0) {
			const rows = createDialogRows(values);
			setDialogRows(rows);
			// The table data is written imperatively: the adapter applies complex props at insert
			// time, a later render does not reach the host property.
			const table = dialogRef.current?.querySelector<HTMLElement & { _data?: unknown }>('kol-table-stateful');
			if (table) {
				table._data = rows;
			}
			void dialogRef.current?.openModal();
		}
	};

	return (
		<section className="app-section app-container" id="form">
			<h2 className="app-section-title">{'Contact form'}</h2>
			<p className="app-section-intro">
				{'Every field is a real KoliBri component. Submitting validates all fields, shows an accessible error list and opens the confirmation dialog.'}
			</p>
			<div className="app-form-panel">
				<KolForm _errorList={errorList} _on={{ onSubmit }}>
					<div className="app-form-grid">
						{FIELDS.map((field, index) => (
							<div className={index >= 12 ? 'app-form-wide' : undefined} key={field.name}>
								{renderField(field)}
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
