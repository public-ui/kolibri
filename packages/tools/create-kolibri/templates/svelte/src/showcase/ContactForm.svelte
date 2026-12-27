<script lang="ts">
	import { KolButton, KolDialog, KolForm, KolInputCheckbox, KolInputDate, KolInputEmail, KolInputFile, KolInputNumber, KolInputPassword, KolInputRadio, KolInputRange, KolInputText, KolSelect, KolTableStateful, KolTextarea } from '@public-ui/svelte';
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

	const values = $state<FieldValues>({ priority: 5 });

	// The svelte adapter forwards component props but not the id attribute, so the host ids
	// used by the error list links are assigned after mount.
	$effect(() => {
		for (const field of FIELDS) {
			const host = [...document.querySelectorAll<HTMLElement>('kol-form *')].find((element) => (element as HTMLElement & { _name?: string })._name === field.name);
			if (host && host.id !== `field-${field.name}`) {
				host.id = `field-${field.name}`;
			}
		}
	});
	let fieldErrors = $state<FieldError[]>([]);
	let dialogRows = $state<{ label: string; value: string }[]>([]);
	const dialogElement = (): (HTMLElement & { showModal: () => Promise<void>; close: () => Promise<void> }) | undefined =>
		document.querySelector('kol-dialog') ?? undefined;

	const errorList = $derived(
		fieldErrors.map((error) => ({
			message: error.message,
			selector: `#field-${error.name}`,
		})),
	);

	const errorFor = (field: Field): FieldError | undefined => fieldErrors.find((error) => error.name === field.name);

	const updateField = (field: Field, value: string | number | boolean) => {
		values[field.name] = value;
	};

	const propsFor = (field: Field): Record<string, unknown> => {
		const error = errorFor(field);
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
			case 'checkbox': {
				props._checked = values[field.name] === true;
				break;
			}
			case 'number': {
				props._max = field.max;
				props._min = field.min;
				break;
			}
			case 'radio': {
				props._options = field.options;
				break;
			}
			case 'range': {
				props._max = field.max;
				props._min = field.min;
				props._step = field.step;
				props._value = typeof values[field.name] === 'number' ? values[field.name] : field.min;
				break;
			}
			case 'select': {
				props._options = field.options;
				break;
			}
			case 'textarea': {
				props._rows = field.rows;
				break;
			}
		}
		return props;
	};

	const onSubmit = () => {
		// The values object is already kept up to date by the onInput bindings of every field.
		fieldErrors = validateForm(values);
		if (fieldErrors.length > 0) {
			// Move the focus to the error list, like the KoliBri form sample does.
			void document.querySelector('kol-form')?.focusErrorList?.();
		}
		if (fieldErrors.length === 0) {
			dialogRows = createDialogRows(values);
			void dialogElement()?.showModal();
		}
	};

	const closeDialog = () => {
		void dialogElement()?.close();
	};
</script>

<section id="form" class="app-section app-container">
	<h2 class="app-section-title">{'Contact form'}</h2>
	<p class="app-section-intro">
		{'Every field is a real KoliBri component. Submitting validates all fields, shows an accessible error list and opens the confirmation dialog.'}
	</p>
	<div class="app-form-panel">
		<KolForm _errorList={errorList} _on={{ onSubmit }}>
			<div class="app-form-grid">
				{#each FIELDS as field, index (field.name)}
					{@const FieldComponent = COMPONENT_BY_KIND[field.kind as keyof typeof COMPONENT_BY_KIND]}
					<div class={index >= 12 ? 'app-form-wide' : undefined}>
						<FieldComponent {...propsFor(field)} />
					</div>
				{/each}
			</div>
			<div class="app-form-actions">
				<KolButton _label="Send message" _type="submit" _variant="primary" />
				<KolButton _label="Reset form" _type="reset" _variant="secondary" />
			</div>
		</KolForm>
	</div>
	<KolDialog _label="Submitted data" _variant="card" _width="42rem">
		<div class="app-dialog-body">
			<KolTableStateful _data={dialogRows} _headers={TABLE_HEADERS} _label="Submitted data" />
			<KolButton _label="Close" _on={{ onClick: closeDialog }} _variant="primary" />
		</div>
	</KolDialog>
</section>
