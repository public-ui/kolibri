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
} from '@public-ui/solid';
import { createSignal, For, type Component } from 'solid-js';
import { Dynamic } from 'solid-js/web';

import { createDialogRows, FIELDS, validateForm, type Field, type FieldError, type FieldValues } from '../shared/model';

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

export const ContactForm: Component = () => {
	const [values, setValues] = createSignal<FieldValues>({ priority: 5 });
	const dialogElement = (): (HTMLElement & { showModal: () => Promise<void>; close: () => Promise<void> }) | undefined =>
		document.querySelector('#kolibri-dialog') ?? undefined;

	const formElement = (): HTMLElement | undefined => document.querySelector<HTMLElement>('kol-form');

	const errorFor = (field: Field): FieldError | undefined => {
		const input = formElement()?.querySelector<HTMLElement & { _msg?: unknown }>(`#field-${field.name}`);
		const msg = input?._msg as { _description?: string } | undefined;
		return msg?._description ? { label: field.label, message: msg._description, name: field.name } : undefined;
	};

	const updateField = (field: Field, value: string | number | boolean) => {
		setValues((current) => ({ ...current, [field.name]: value }));
	};

	const propsFor = (field: Field): Record<string, unknown> => {
		const error = errorFor(field);
		const current = values();
		const props: Record<string, unknown> = {
			_hint: field.hint,
			_id: `field-${field.name}`,
			id: `field-${field.name}`,
			_label: field.label,
			_name: field.name,
			_on: {
				onInput: (event: Event, value: string | number | boolean) => updateField(field, value),
				onChange: (event: Event, value: string | number | boolean) => updateField(field, value),
			},
			_required: field.required,
			_touched: true,
		};
		if (error) {
			props._msg = { _type: 'error', _description: error.message };
		}
		switch (field.kind) {
			case 'checkbox':
				props._checked = current[field.name] === true;
				break;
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
				props._value = typeof current[field.name] === 'number' ? current[field.name] : field.min;
				break;
			case 'select':
				props._options = field.options;
				break;
			case 'textarea':
				props._rows = field.rows;
				break;
		}
		return props;
	};

	const onSubmit = () => {
		const current = values();
		const errors = validateForm(current);
		// The error state is written to the web components imperatively: the adapter applies
		// complex props at insert time, a later signal change does not reach the host property.
		const form = formElement();
		if (form) {
			form._errorList = errors.map((error) => ({
				message: error.message,
				selector: `#field-${error.name}`,
			}));
			if (errors.length > 0) {
				// Move the focus to the error list, like the KoliBri form sample does.
				void form.focusErrorList?.();
			}
			for (const field of FIELDS) {
				const input = form.querySelector<HTMLElement & { _msg?: unknown }>(`#field-${field.name}`);
				if (input) {
					const error = errors.find((entry) => entry.name === field.name);
					input._msg = error ? { _type: 'error', _description: error.message } : '';
				}
			}
		}
		if (errors.length === 0) {
			// The table data is written imperatively for the same reason as the error list.
			const table = dialogElement()?.querySelector<HTMLElement & { _data?: unknown }>('kol-table-stateful');
			if (table) {
				table._data = createDialogRows(current);
			}
			void dialogElement()?.showModal();
		}
	};

	const closeDialog = () => {
		void dialogElement()?.close();
	};

	return (
		<section id="form" class="app-section app-container">
			<h2 class="app-section-title">{'Contact form'}</h2>
			<p class="app-section-intro">
				{'Every field is a real KoliBri component. Submitting validates all fields, shows an accessible error list and opens the confirmation dialog.'}
			</p>
			<div class="app-form-panel">
				<KolForm _on={{ onSubmit }}>
					<div class="app-form-grid">
						<For each={FIELDS}>
							{(field, index) => (
								<div class={index() >= 12 ? 'app-form-wide' : undefined}>
									<Dynamic component={COMPONENT_BY_KIND[field.kind]} {...propsFor(field)} />
								</div>
							)}
						</For>
					</div>
					<div class="app-form-actions">
						<KolButton _label="Send message" _type="submit" _variant="primary" />
						<KolButton _label="Reset form" _type="reset" _variant="secondary" />
					</div>
				</KolForm>
			</div>
			<KolDialog id="kolibri-dialog" _label="Submitted data" _variant="card" _width="42rem">
				<div class="app-dialog-body">
					<KolTableStateful _headers={TABLE_HEADERS} _label="Submitted data" />
					<KolButton _label="Close" _on={{ onClick: closeDialog }} _variant="primary" />
				</div>
			</KolDialog>
		</section>
	);
};
