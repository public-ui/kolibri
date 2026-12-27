/**
 * Client module of the express showcase. The markup is already server-rendered; this module
 * registers the components (upgrading the server output), wires the interactive callbacks
 * that cannot travel as attributes, and runs the validation, error list and dialog exactly
 * like in the other templates.
 */
import { register } from './vendor/@public-ui/components/dist/index.js';
import { defineCustomElements } from './vendor/@public-ui/components/dist/loader/index.js';
import { DEFAULT } from './vendor/@public-ui/theme-default/dist/index.mjs';

import { readFormValues } from './form-values.js';
import { applyColorScheme, createDialogRows, FIELDS, initColorScheme, validateForm } from './model.js';

void register(DEFAULT, defineCustomElements, { reflectInputValues: true }).then(() => {
	const kolibriForm = document.querySelector('#kolibri-form');
	const dialog = document.querySelector('#kolibri-dialog');
	const heroButton = document.querySelector('.app-hero-actions kol-button');
	const closeButton = dialog?.querySelector('kol-button');

	initColorScheme();
	// The dark switch is server-rendered without a callback; wire it here.
	const darkSwitch = document.querySelector('#dark-switch');
	if (darkSwitch) {
		darkSwitch._checked = initColorScheme() === 'dark';
		darkSwitch._on = {
			onChange: (event, value) => {
				applyColorScheme(value === true ? 'dark' : 'light');
			},
		};
	}
	if (heroButton) {
		heroButton._on = {
			onClick: () => document.querySelector('#form')?.scrollIntoView({ behavior: 'smooth' }),
		};
	}
	if (closeButton) {
		closeButton._on = {
			onClick: () => void dialog.close(),
		};
	}

	// Options cannot travel as server-rendered attributes, so the client assigns them.
	for (const field of FIELDS) {
		if (field.kind === 'radio' || field.kind === 'select') {
			const host = document.querySelector(`#field-${field.name}`);
			if (host) {
				host._options = field.options;
			}
		}
	}

	if (kolibriForm) {
		kolibriForm._on = {
			onSubmit: () => {
				const values = readFormValues(kolibriForm, FIELDS);
				const fieldErrors = validateForm(values);
				kolibriForm._errorList = fieldErrors.map((error) => ({
					message: error.message,
					selector: `#field-${error.name}`,
				}));
				for (const field of FIELDS) {
					const input = kolibriForm.querySelector(`#field-${field.name}`);
					if (input) {
						const error = fieldErrors.find((entry) => entry.name === field.name);
						input._msg = error ? { _type: 'error', _description: error.message } : '';
					}
				}
				if (fieldErrors.length > 0) {
					// Move the focus to the error list, like the KoliBri form sample does.
					void kolibriForm.focusErrorList?.();
				}
				if (fieldErrors.length === 0 && dialog) {
					// The server-rendered output can contain a second table copy; every instance gets the data.
					dialog.querySelectorAll('kol-table-stateful').forEach((table) => {
						table._data = createDialogRows(values);
					});
					void dialog.showModal();
				}
			},
		};
	}
});
