<template>
	<section id="form" class="app-section app-container">
		<h2 class="app-section-title">{{ 'Contact form' }}</h2>
		<p class="app-section-intro">
			{{ 'Every field is a real KoliBri component. Submitting validates all fields, shows an accessible error list and opens the confirmation dialog.' }}
		</p>
		<div class="app-form-panel">
			<KolForm ref="kolibriForm" :_errorList="errorList" :_on="{ onSubmit }">
				<div class="app-form-grid">
					<div v-for="(field, index) in FIELDS" :key="field.name" :class="index >= 12 ? 'app-form-wide' : undefined">
						<component
							:is="COMPONENT_BY_KIND[field.kind]"
							v-bind="propsFor(field)"
							:_on="{ onInput: (event, value) => updateField(field, value), onChange: (event, value) => updateField(field, value) }"
						/>
					</div>
				</div>
				<div class="app-form-actions">
					<KolButton _label="Send message" _type="submit" _variant="primary" />
					<KolButton _label="Reset form" _type="reset" _variant="secondary" />
				</div>
			</KolForm>
		</div>
		<KolDialog ref="dialogComponent" _label="Submitted data" _variant="card" _width="42rem">
			<div class="app-dialog-body">
				<KolTableStateful :_data="dialogRows" :_headers="TABLE_HEADERS" />
				<KolButton _label="Close" :_on="{ onClick: closeDialog }" _variant="primary" />
			</div>
		</KolDialog>
	</section>
</template>

<script setup lang="ts">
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
} from '@public-ui/vue';
import { computed, reactive, ref } from 'vue';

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

const values = reactive<FieldValues>({});
const fieldErrors = ref<FieldError[]>([]);
const dialogRows = ref<{ label: string; value: string }[]>([]);
const kolibriForm = ref<HTMLKolFormElement>(null);
const dialogComponent = ref<{ $el?: HTMLElement & { showModal: () => Promise<void>; close: () => Promise<void> } } | null>(null);
const dialogElement = () => dialogComponent.value?.$el;

const errorList = computed(() =>
	fieldErrors.value.map((error) => ({
		message: error.message,
		selector: `#field-${error.name}`,
	})),
);

const errorFor = (field: Field): FieldError | undefined => fieldErrors.value.find((error) => error.name === field.name);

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
		_required: field.required,
		_touched: true,
	};
	if (error) {
		props._msg = { _type: 'error', _description: error.message };
	}
	switch (field.kind) {
		case 'checkbox':
			props._checked = values[field.name] === true;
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
			props._value = typeof values[field.name] === 'number' ? values[field.name] : field.min;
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
	// The values object is already kept up to date by the onInput bindings of every field.
	fieldErrors.value = validateForm(values);
	if (fieldErrors.value.length > 0) {
		// Move the focus to the error list, like the KoliBri form sample does.
		void kolibriForm.value?.focusErrorList?.();
	}
	if (fieldErrors.value.length === 0) {
		dialogRows.value = createDialogRows(values);
		void dialogElement()?.showModal();
	}
};

const closeDialog = () => {
	void dialogElement()?.close();
};
</script>
