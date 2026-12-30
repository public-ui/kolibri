import { Component, CUSTOM_ELEMENTS_SCHEMA, ElementRef, signal, viewChild } from '@angular/core';

import { readFormValues } from '../../shared/form-values';
import { createDialogRows, FIELDS, validateForm, type Field, type FieldError, type FieldValues } from '../../shared/model';

@Component({
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
	selector: 'app-showcase-contact-form',
	templateUrl: './contact-form.component.html',
})
export class ContactFormComponent {
	protected readonly FIELDS = FIELDS;

	protected readonly TABLE_HEADERS = {
		horizontal: [
			[
				{ key: 'label', label: 'Field' },
				{ key: 'value', label: 'Value' },
			],
		],
	};

	protected readonly errorList = signal<{ message: string; selector: string }[]>([]);
	protected readonly dialogRows = signal<{ label: string; value: string }[]>([]);
	private readonly dialog = viewChild.required<ElementRef<HTMLElement & { showModal: () => Promise<void>; close: () => Promise<void> }>>('dialog');
	private readonly formHost = viewChild.required<ElementRef<HTMLElement>>('formHost');

	private readonly errors = signal<FieldError[]>([]);

	protected readonly formHandler = {
		onSubmit: (event: Event) => {
			const values: FieldValues = {};
			Object.assign(values, readFormValues(this.formHost().nativeElement, FIELDS));
			const fieldErrors = validateForm(values);
			this.errors.set(fieldErrors);
			void (this.formHost().nativeElement as HTMLElement & { focusErrorList?: () => Promise<void> }).focusErrorList?.();
			this.errorList.set(fieldErrors.map((error) => ({ message: error.message, selector: `#field-${error.name}` })));
			if (fieldErrors.length === 0) {
				this.dialogRows.set(createDialogRows(values));
				void this.dialog().nativeElement.showModal();
			}
		},
	};

	protected readonly closeHandler = {
		onClick: () => void this.dialog().nativeElement.close(),
	};

	protected fieldId(field: Field): string {
		return `field-${field.name}`;
	}

	protected isRequired(field: Field): boolean {
		return field.required === true;
	}

	/* The template renders every field kind through the same switch, so these accessors keep
	 * the strict template type checks happy without narrowing the union in the markup. */
	protected maxOf(field: Field): number | undefined {
		return field.kind === 'number' || field.kind === 'range' ? field.max : undefined;
	}

	protected minOf(field: Field): number | undefined {
		return field.kind === 'number' || field.kind === 'range' ? field.min : undefined;
	}

	protected msgFor(field: Field): { _description: string; _type: 'error' } | undefined {
		const error = this.errors().find((entry) => entry.name === field.name);
		return error ? { _description: error.message, _type: 'error' } : undefined;
	}

	protected optionsOf(field: Field): { label: string; value: string }[] {
		return field.kind === 'radio' || field.kind === 'select' ? field.options : [];
	}

	protected rowsOf(field: Field): number | undefined {
		return field.kind === 'textarea' ? field.rows : undefined;
	}

	protected stepOf(field: Field): number | undefined {
		return field.kind === 'range' ? field.step : undefined;
	}
}
