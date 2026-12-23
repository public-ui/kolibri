/**
 * Single source for the showcase content and validation. Every template syncs this file and
 * implements the same 16-field contact form on top of it, so all generated projects behave
 * identically. Framework templates map `Field.kind` to their own KoliBri component bindings;
 * the framework-free templates (html, astro) render with `showcase.ts`.
 */

export type FieldOption = {
	label: string;
	value: string;
};

type FieldBase = {
	/** Shown as an additional hint below the input. */
	hint?: string;
	label: string;
	name: string;
	/** Marks the field as mandatory; the range field is intentionally always optional. */
	required?: boolean;
};

export type Field = FieldBase &
	(
		| {
				kind: 'checkbox';
		  }
		| {
				kind: 'date';
		  }
		| {
				kind: 'email';
		  }
		| {
				kind: 'file';
		  }
		| {
				kind: 'number';
				max?: number;
				min?: number;
		  }
		| {
				kind: 'password';
				minLength?: number;
		  }
		| {
				kind: 'radio';
				options: FieldOption[];
		  }
		| {
				kind: 'range';
				max: number;
				min: number;
				step?: number;
		  }
		| {
				kind: 'select';
				options: FieldOption[];
		  }
		| {
				kind: 'text';
				minLength?: number;
				pattern?: string;
				patternMessage?: string;
				placeholder?: string;
		  }
		| {
				kind: 'textarea';
				minLength?: number;
				rows?: number;
		  }
	);

export type FieldValues = Record<string, string | number | boolean>;

export type FieldError = {
	label: string;
	message: string;
	name: string;
};

export type DialogRow = {
	label: string;
	value: string;
};

export const FIELDS: Field[] = [
	{
		kind: 'radio',
		label: 'Salutation',
		name: 'salutation',
		options: [
			{ label: 'Mrs.', value: 'mrs' },
			{ label: 'Mr.', value: 'mr' },
			{ label: 'Diverse', value: 'diverse' },
		],
		required: true,
	},
	{
		kind: 'text',
		label: 'First name',
		name: 'firstName',
		required: true,
	},
	{
		kind: 'text',
		label: 'Last name',
		name: 'lastName',
		required: true,
	},
	{
		kind: 'email',
		label: 'Email',
		name: 'email',
		required: true,
	},
	{
		kind: 'text',
		label: 'Phone',
		name: 'phone',
		pattern: '^[+0-9 ()/-]{5,}$',
		patternMessage: 'Enter a phone number with at least 5 digits, for example +49 30 123456.',
	},
	{
		kind: 'date',
		label: 'Date of birth',
		name: 'dateOfBirth',
		required: true,
	},
	{
		kind: 'number',
		label: 'Number of attendees',
		name: 'attendees',
		max: 10,
		min: 1,
		required: true,
	},
	{
		kind: 'password',
		label: 'Password',
		minLength: 8,
		name: 'password',
		required: true,
	},
	{
		kind: 'text',
		label: 'Website',
		name: 'website',
		pattern: '^https?://\\S+\\.\\S+$',
		patternMessage: 'Enter a URL that starts with http:// or https://.',
	},
	{
		kind: 'select',
		label: 'Federal state',
		name: 'federalState',
		options: [
			{ label: 'Baden-Württemberg', value: 'baden-wuerttemberg' },
			{ label: 'Bavaria', value: 'bavaria' },
			{ label: 'Berlin', value: 'berlin' },
			{ label: 'Brandenburg', value: 'brandenburg' },
			{ label: 'Bremen', value: 'bremen' },
			{ label: 'Hamburg', value: 'hamburg' },
			{ label: 'Hesse', value: 'hesse' },
			{ label: 'Lower Saxony', value: 'lower-saxony' },
			{ label: 'Mecklenburg-Western Pomerania', value: 'mecklenburg-western-pomerania' },
			{ label: 'North Rhine-Westphalia', value: 'north-rhine-westphalia' },
			{ label: 'Rhineland-Palatinate', value: 'rhineland-palatinate' },
			{ label: 'Saarland', value: 'saarland' },
			{ label: 'Saxony', value: 'saxony' },
			{ label: 'Saxony-Anhalt', value: 'saxony-anhalt' },
			{ label: 'Schleswig-Holstein', value: 'schleswig-holstein' },
			{ label: 'Thuringia', value: 'thuringia' },
		],
		required: true,
	},
	{
		kind: 'select',
		label: 'Topic',
		name: 'topic',
		options: [
			{ label: 'Accessibility', value: 'accessibility' },
			{ label: 'Components', value: 'components' },
			{ label: 'Theming', value: 'theming' },
			{ label: 'Other', value: 'other' },
		],
		required: true,
	},
	{
		kind: 'range',
		label: 'Priority',
		max: 10,
		min: 1,
		name: 'priority',
		step: 1,
	},
	{
		kind: 'textarea',
		label: 'Message',
		minLength: 10,
		name: 'message',
		required: true,
		rows: 6,
	},
	{
		kind: 'checkbox',
		label: 'Subscribe to the newsletter',
		name: 'newsletter',
	},
	{
		kind: 'checkbox',
		label: 'I have read the privacy policy and agree to it',
		name: 'privacy',
		required: true,
	},
	{
		kind: 'file',
		label: 'Attachment',
		name: 'attachment',
	},
];

export const FIELD_COUNT = FIELDS.length;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isEmpty = (value: FieldValues[string] | undefined): boolean =>
	value === undefined || value === null || value === '' || (typeof value === 'number' && Number.isNaN(value));

/**
 * Returns the first validation error of the field, or nothing when the value is valid.
 */
export const validateField = (field: Field, value: FieldValues[string] | undefined): string | undefined => {
	const label = field.label;

	if (field.required && isEmpty(value)) {
		return `${label} is required.`;
	}
	if (isEmpty(value)) {
		return undefined;
	}

	if (field.kind === 'email' && !emailPattern.test(String(value))) {
		return `${label} must be a valid email address.`;
	}
	if (field.kind === 'text' && field.pattern && !new RegExp(field.pattern).test(String(value))) {
		return field.patternMessage ?? `${label} has an invalid format.`;
	}
	if ((field.kind === 'text' || field.kind === 'textarea' || field.kind === 'password') && field.minLength && String(value).length < field.minLength) {
		return `${label} must contain at least ${field.minLength} characters.`;
	}
	if ((field.kind === 'number' || field.kind === 'range') && typeof field.min === 'number' && Number(value) < field.min) {
		return `${label} must be ${field.min} or greater.`;
	}
	if (field.kind === 'number' && typeof field.max === 'number' && Number(value) > field.max) {
		return `${label} must be ${field.max} or less.`;
	}
	return undefined;
};

/**
 * Validates the complete form against the field definitions.
 */
export const validateForm = (values: FieldValues): FieldError[] =>
	FIELDS.map((field) => ({ field, message: validateField(field, values[field.name]) }))
		.filter((result): result is { field: Field; message: string } => typeof result.message === 'string')
		.map(({ field, message }) => ({ label: field.label, message, name: field.name }));

/**
 * Turns the submitted values into the rows of the confirmation dialog table.
 */
export const createDialogRows = (values: FieldValues): DialogRow[] =>
	FIELDS.map((field) => {
		const value = values[field.name];
		let text: string;
		if (field.kind === 'checkbox') {
			text = value === true || value === 'on' ? 'Yes' : 'No';
		} else if (field.kind === 'file') {
			const name = typeof value === 'string' ? value : '';
			text = name ? (name.split(/[\\/]/).pop() ?? 'Selected') : '—';
		} else if (isEmpty(value)) {
			text = '—';
		} else if (field.kind === 'radio' || field.kind === 'select') {
			text = field.options.find((option) => option.value === String(value))?.label ?? String(value);
		} else {
			text = String(value);
		}
		return { label: field.label, value: text };
	});

export type ColorScheme = 'dark' | 'light';

export const COLOR_SCHEME_STORAGE_KEY = 'kolibri-color-scheme';

/**
 * Returns the scheme the page starts with: the stored choice, otherwise the operating system
 * preference, otherwise light. Server rendering without a window starts with light.
 */
export const getInitialColorScheme = (): ColorScheme => {
	if (typeof window === 'undefined') {
		return 'light';
	}
	try {
		const stored = window.localStorage.getItem(COLOR_SCHEME_STORAGE_KEY);
		if (stored === 'dark' || stored === 'light') {
			return stored;
		}
	} catch {
		// The storage can be unavailable, the system preference still applies.
	}
	return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

/**
 * Forces the given color scheme on the document root. The seed stylesheet resolves all colors
 * with `light-dark()`, so switching `color-scheme` restyles the whole page including the
 * components.
 */
export const applyColorScheme = (scheme: ColorScheme): void => {
	document.documentElement.style.colorScheme = scheme;
	try {
		window.localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, scheme);
	} catch {
		// Persisting is best effort; the scheme still applies for this page view.
	}
};

/**
 * Applies the initial scheme the page should start with.
 */
export const initColorScheme = (): ColorScheme => {
	const scheme = getInitialColorScheme();
	if (scheme === 'dark') {
		applyColorScheme('dark');
	}
	return scheme;
};
