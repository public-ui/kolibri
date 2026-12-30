import { generateBemClassNames } from 'typed-bem';

/**
 * Central BEM Schema Registry for all KoliBri Components
 *
 * This file serves as the single source of truth for all BEM class name structures
 * across the entire KoliBri component library. By centralizing component schemas here,
 * we ensure consistency, prevent duplication, and enable powerful tooling.
 *
 * Benefits:
 * - Type safety across all components
 * - Consistent BEM structure
 * - Single point of maintenance
 * - Automatic SCSS generation
 * - Better IDE support and autocomplete
 * - forBlock integration for component-specific generators
 */

/**
 * Complete schema definition for all KoliBri components
 */
export type KoliBriComponentsBemSchema = {
	'kol-abbr': {
		modifiers: Set<'has-label'>;
	};
	'kol-accordion': {
		elements: {
			content: {
				modifiers: null;
			};
			heading: {
				modifiers: null;
			};
			wrapper: {
				modifiers: null;
			};
			'wrapper-animation': {
				modifiers: null;
			};
		};
		modifiers: Set<'disabled' | 'open'>;
	};
	'kol-alert': {
		/**
		 * Here we define the elements we needed
		 * to realize a minimal full featured alert
		 * component (DOM).
		 */
		elements: {
			container: {
				modifiers: null;
			};
			icon: {
				modifiers: null;
			};
			heading: {
				/**
				 * Some elements needs modifiers to
				 * style them properly.
				 */
				modifiers: Set<'h0' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'>;
			};
			content: {
				modifiers: null;
			};
			closer: {
				modifiers: null;
			};
		};
		/**
		 * Here we define the modifiers related to the
		 * kol-alert component properties.
		 */
		modifiers: Set<'hasCloser' | 'type-default' | 'type-error' | 'type-info' | 'type-success' | 'type-warning' | 'variant-card' | 'variant-msg'>;
	};
	'kol-avatar': {
		elements: {
			image: {
				modifiers: null;
			};
			initials: {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-badge': {
		elements: {
			label: {
				modifiers: null;
			};
			'smart-button': {
				modifiers: null;
			};
		};
		modifiers: Set<'has-smart-button'>;
	};
	'kol-breadcrumb': {
		elements: {
			icon: {
				modifiers: null;
			};
			link: {
				modifiers: null;
			};
			list: {
				modifiers: null;
			};
			'list-element': {
				modifiers: null;
			};
			'list-element-span': {
				modifiers: null;
			};
			separator: {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-button': {
		elements: {
			'interactive-element': {
				modifiers: null;
			};
			text: {
				modifiers: null;
			};
			tooltip: {
				modifiers: null;
			};
		};
		modifiers: Set<'disabled' | 'hide-label' | 'inline' | 'standalone'>;
	};
	'kol-card': {
		elements: {
			'close-button': {
				modifiers: null;
			};
			content: {
				modifiers: null;
			};
			header: {
				modifiers: null;
			};
			image: {
				modifiers: null;
			};
			link: {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-checkbox': {
		elements: {
			'field-control': {
				modifiers: Set<'checked' | 'indeterminate' | 'variant-button' | 'variant-default' | 'variant-switch'>;
			};
		};
		modifiers: Set<'checked' | 'indeterminate' | 'label-align-left' | 'label-align-right' | 'variant-button' | 'variant-default' | 'variant-switch'>;
	};
	'kol-checkbox-control': {
		elements: {
			icon: {
				modifiers: null;
			};
			input: {
				modifiers: null;
			};
		};
		modifiers: Set<
			| 'checked'
			| 'default'
			| 'disabled'
			| 'error'
			| 'indeterminate'
			| 'info'
			| 'required'
			| 'success'
			| 'touched'
			| 'variant-button'
			| 'variant-default'
			| 'variant-switch'
			| 'warning'
		>;
	};
	'kol-close-button': {
		modifiers: null;
	};
	'kol-combobox': {
		elements: {
			delete: {
				modifiers: null;
			};
			group: {
				modifiers: null;
			};
		};
		modifiers: Set<'open'>;
	};
	/** Toggle button of `kol-combobox`, opening and closing the suggestion list. */
	'kol-combobox-toggle': {
		modifiers: null;
	};
	'kol-custom-suggestions-option': {
		modifiers: Set<'active' | 'disabled'>;
	};
	'kol-custom-suggestions-options-group': {
		modifiers: Set<'cursor-hidden' | 'open'>;
	};
	/** Toggle icon of `kol-single-select`, opening and closing the option list. */
	'kol-custom-suggestions-toggle': {
		modifiers: Set<'disabled'>;
	};
	'kol-details': {
		elements: {
			content: {
				modifiers: null;
			};
			heading: {
				modifiers: null;
			};
			wrapper: {
				modifiers: null;
			};
			'wrapper-animation': {
				modifiers: null;
			};
		};
		modifiers: Set<'disabled' | 'open'>;
	};
	/**
	 * The dialog carries both its own block class and the deprecated `kol-modal` one, and marks
	 * its variant with an element-style suffix (`kol-dialog__blank`, `kol-dialog__card`) rather
	 * than a modifier. Both are part of the published theming surface and are kept verbatim.
	 */
	'kol-dialog': {
		elements: {
			blank: {
				modifiers: null;
			};
			card: {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-drawer': {
		elements: {
			content: {
				modifiers: null;
			};
			dialog: {
				modifiers: null;
			};
			wrapper: {
				modifiers: Set<'bottom' | 'is-closing' | 'left' | 'open' | 'right' | 'top'>;
			};
		};
		modifiers: null;
	};
	'kol-field-control': {
		elements: {
			hint: {
				modifiers: null;
			};
			input: {
				modifiers: null;
			};
			label: {
				modifiers: Set<'visually-hidden'>;
			};
			'label-text': {
				modifiers: null;
			};
		};
		modifiers: Set<
			| 'default'
			| 'disabled'
			| 'error'
			| 'hide-label'
			| 'info'
			| 'label-align-left'
			| 'label-align-right'
			| 'read-only'
			| 'required'
			| 'success'
			| 'touched'
			| 'warning'
		>;
	};
	'kol-form': {
		elements: {
			alert: {
				modifiers: null;
			};
			form: {
				modifiers: null;
			};
			link: {
				modifiers: null;
			};
			'mandatory-fields-hint': {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-form-field': {
		elements: {
			counter: {
				modifiers: null;
			};
			hint: {
				modifiers: null;
			};
			input: {
				modifiers: Set<'orientation-horizontal' | 'orientation-vertical'>;
			};
			label: {
				modifiers: Set<'legend'>;
			};
			'label-text': {
				modifiers: null;
			};
			msg: {
				modifiers: null;
			};
			tooltip: {
				modifiers: null;
			};
		};
		modifiers: Set<
			| 'default'
			| 'disabled'
			| 'error'
			| 'hidden-msg'
			| 'hide-label'
			| 'info'
			| 'msg-type-default'
			| 'msg-type-error'
			| 'msg-type-info'
			| 'msg-type-success'
			| 'msg-type-warning'
			| 'radio'
			| 'read-only'
			| 'required'
			| 'success'
			| 'touched'
			| 'warning'
		>;
	};
	'kol-heading': {
		modifiers: Set<'group'>;
	};
	/**
	 * The headline itself, rendered by `kol-heading` and by every component with a heading of its
	 * own. Themes style it by level (`kol-headline--h1` … `kol-headline--strong`).
	 */
	'kol-headline': {
		modifiers: Set<'group' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'primary' | 'secondary' | 'single' | 'strong'>;
	};
	'kol-icon': {
		elements: {
			icon: {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-image': {
		modifiers: null;
	};
	'kol-input': {
		modifiers: Set<'default' | 'disabled' | 'error' | 'info' | 'readonly' | 'required' | 'success' | 'touched' | 'warning'>;
	};
	'kol-input-color': {
		elements: {
			input: {
				modifiers: Set<'color'>;
			};
		};
		modifiers: null;
	};
	'kol-input-container': {
		elements: {
			adornment: {
				modifiers: Set<'end' | 'start'>;
			};
			/** Browse button of `kol-input-file`. */
			button: {
				modifiers: null;
			};
			container: {
				modifiers: null;
			};
			/** Name of the selected files of `kol-input-file`. */
			filename: {
				modifiers: Set<'has-file'>;
			};
			icon: {
				modifiers: null;
			};
			'smart-button': {
				modifiers: null;
			};
		};
		modifiers: Set<'default' | 'disabled' | 'error' | 'info' | 'is-dragover' | 'success' | 'warning'>;
	};
	'kol-input-date': {
		modifiers: null;
	};
	'kol-input-email': {
		modifiers: null;
	};
	'kol-input-file': {
		modifiers: null;
	};
	'kol-input-number': {
		elements: {
			'step-button': {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-input-password': {
		elements: {
			'password-toggle-button': {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-input-radio': {
		elements: {
			input: {
				modifiers: null;
			};
		};
		modifiers: Set<'checked' | 'default' | 'disabled' | 'error' | 'info' | 'required' | 'success' | 'touched' | 'warning'>;
	};
	'kol-input-range': {
		elements: {
			input: {
				modifiers: Set<'number' | 'range'>;
			};
			'inputs-wrapper': {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-input-text': {
		elements: {
			'clear-button': {
				modifiers: Set<'hidden'>;
			};
		};
		modifiers: null;
	};
	'kol-kolibri': {
		elements: {
			text: {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-link': {
		elements: {
			'interactive-element': {
				modifiers: null;
			};
			icon: {
				modifiers: null;
			};
			text: {
				modifiers: null;
			};
			tooltip: {
				modifiers: null;
			};
		};
		modifiers: Set<'disabled' | 'external-link' | 'hide-label' | 'inline' | 'standalone'>;
	};
	'kol-meter': {
		elements: {
			bar: {
				modifiers: null;
			};
			'bar-label': {
				modifiers: null;
			};
			'bar-state': {
				modifiers: Set<'optimum' | 'suboptimal' | 'critical'>;
			};
			'bar-track': {
				modifiers: null;
			};
			'bar-fill': {
				modifiers: Set<'optimum' | 'suboptimal' | 'critical'>;
			};
			'bar-background': {
				modifiers: null;
			};
			'bar-border': {
				modifiers: null;
			};
			'value-unit': {
				modifiers: null;
			};
			value: {
				modifiers: null;
			};
			unit: {
				modifiers: null;
			};
		};
		modifiers: Set<'vertical'>;
	};
	'kol-modal': {
		elements: {
			blank: {
				modifiers: null;
			};
			card: {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-nav': {
		elements: {
			compact: {
				modifiers: null;
			};
			entry: {
				modifiers: Set<'button' | 'collapsible' | 'link'>;
			};
			'entry-wrapper': {
				modifiers: null;
			};
			list: {
				modifiers: Set<'nested' | 'vertical'>;
			};
			'list-item': {
				modifiers: Set<'active' | 'expanded' | 'has-children'>;
			};
			navigation: {
				modifiers: null;
			};
			'toggle-button': {
				modifiers: null;
			};
		};
		modifiers: Set<'is-compact'>;
	};
	'kol-pagination': {
		elements: {
			button: {
				modifiers: Set<'first' | 'last' | 'next' | 'numbers' | 'previous' | 'selected'>;
			};
			entries: {
				modifiers: null;
			};
			navigation: {
				modifiers: null;
			};
			'navigation-list': {
				modifiers: null;
			};
			'page-size-select': {
				modifiers: null;
			};
			separator: {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-popover': {
		elements: {
			arrow: {
				modifiers: Set<'top' | 'right' | 'bottom' | 'left'>;
			};
		};
		modifiers: null;
	};
	'kol-popover-button': {
		elements: {
			popover: {
				modifiers: null;
			};
		};
		modifiers: Set<'inline' | 'open'>;
	};
	'kol-progress': {
		elements: {
			bar: {
				modifiers: null;
			};
			'bar-background': {
				modifiers: null;
			};
			'bar-border': {
				modifiers: null;
			};
			'bar-label': {
				modifiers: null;
			};
			'bar-progress': {
				modifiers: null;
			};
			'bar-unit': {
				modifiers: null;
			};
			'bar-value': {
				modifiers: null;
			};
			cycle: {
				modifiers: null;
			};
			'cycle-background': {
				modifiers: null;
			};
			'cycle-border': {
				modifiers: null;
			};
			'cycle-label': {
				modifiers: null;
			};
			'cycle-progress': {
				modifiers: null;
			};
			'cycle-text': {
				modifiers: null;
			};
			'cycle-value': {
				modifiers: null;
			};
			'cycle-whitespace': {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-quote': {
		elements: {
			blockquote: {
				modifiers: null;
			};
			cite: {
				modifiers: null;
			};
			figcaption: {
				modifiers: null;
			};
			quote: {
				modifiers: null;
			};
		};
		modifiers: Set<'block' | 'inline'>;
	};
	'kol-select': {
		elements: {
			optgroup: {
				modifiers: Set<'disabled'>;
			};
			option: {
				modifiers: Set<'disabled' | 'selected'>;
			};
		};
		modifiers: Set<'default' | 'disabled' | 'error' | 'info' | 'required' | 'success' | 'touched' | 'warning'>;
	};
	'kol-single-select': {
		elements: {
			delete: {
				modifiers: null;
			};
			group: {
				modifiers: null;
			};
			'no-results-message': {
				modifiers: null;
			};
			picker: {
				modifiers: Set<'open'>;
			};
			placeholder: {
				modifiers: null;
			};
			search: {
				modifiers: null;
			};
			'search-clear': {
				modifiers: null;
			};
			'search-input': {
				modifiers: null;
			};
			'search-label': {
				modifiers: null;
			};
			sizer: {
				modifiers: null;
			};
			'sizer-label': {
				modifiers: null;
			};
			value: {
				modifiers: null;
			};
		};
		modifiers: Set<'open'>;
	};
	'kol-skip-nav': {
		elements: {
			list: {
				modifiers: null;
			};
			'list-item': {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-span': {
		elements: {
			container: {
				modifiers: null;
			};
			icon: {
				modifiers: Set<'bottom' | 'left' | 'right' | 'top'>;
			};
			label: {
				modifiers: null;
			};
			slot: {
				modifiers: null;
			};
		};
		modifiers: Set<'has-badge' | 'hide-label'>;
	};
	'kol-spin': {
		elements: {
			spinner: {
				modifiers: Set<'cycle' | 'dot' | 'none'>;
			};
			'spinner-element': {
				modifiers: Set<'1' | '2' | '3' | 'neutral'>;
			};
			loader: {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-split-button': {
		elements: {
			button: {
				modifiers: null;
			};
			'horizontal-line': {
				modifiers: null;
			};
			root: {
				modifiers: null;
			};
			'secondary-button': {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-table': {
		/**
		 * Variant classes (`kol-table--<variant>`) are consumer-defined and therefore not part of the
		 * schema; the functional component merges them onto the root as plain classes.
		 */
		elements: {
			body: {
				modifiers: null;
			};
			caption: {
				modifiers: null;
			};
			cell: {
				modifiers: Set<
					| 'actions'
					| 'align-center'
					| 'align-justify'
					| 'align-left'
					| 'align-right'
					| 'ascending'
					| 'body'
					| 'descending'
					| 'header'
					| 'none'
					| 'other'
					| 'selection'
					| 'states'
					| 'sticky-left'
					| 'sticky-right'
				>;
			};
			'cell-actions': {
				modifiers: null;
			};
			'cell-states': {
				modifiers: null;
			};
			'focus-element': {
				modifiers: null;
			};
			footer: {
				modifiers: null;
			};
			head: {
				modifiers: null;
			};
			'head-row': {
				modifiers: null;
			};
			loader: {
				modifiers: Set<'shown'>;
			};
			'loader-cell': {
				modifiers: null;
			};
			row: {
				modifiers: Set<'body' | 'footer'>;
			};
			'scroll-container': {
				modifiers: null;
			};
			selection: {
				modifiers: Set<'checked' | 'indeterminate'>;
			};
			'selection-icon': {
				modifiers: null;
			};
			'selection-input': {
				modifiers: Set<'checkbox' | 'radio'>;
			};
			'selection-input-tooltip': {
				modifiers: null;
			};
			'selection-label': {
				modifiers: Set<'disabled'>;
			};
			settings: {
				modifiers: null;
			};
			sort: {
				modifiers: null;
			};
			'sort-button': {
				modifiers: null;
			};
			'sort-order': {
				modifiers: null;
			};
			spacer: {
				modifiers: Set<'foot' | 'head'>;
			};
			'spacer-line': {
				modifiers: Set<'foot' | 'head'>;
			};
			table: {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-table-settings': {
		elements: {
			actions: {
				modifiers: null;
			};
			column: {
				modifiers: null;
			};
			'column-label': {
				modifiers: null;
			};
			columns: {
				modifiers: null;
			};
			content: {
				modifiers: null;
			};
			'error-message': {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-table-stateful': {
		elements: {
			pagination: {
				modifiers: Set<'both' | 'bottom' | 'top'>;
			};
			'pagination-wrapper': {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-tabs': {
		elements: {
			'button-create': {
				modifiers: null;
			};
			'button-group': {
				modifiers: null;
			};
			content: {
				modifiers: null;
			};
			tab: {
				modifiers: null;
			};
			tablist: {
				modifiers: null;
			};
		};
		modifiers: Set<'align-bottom' | 'align-left' | 'align-right' | 'align-top'>;
	};
	'kol-textarea': {
		modifiers: Set<'default' | 'disabled' | 'error' | 'info' | 'readonly' | 'required' | 'success' | 'touched' | 'warning'>;
	};
	'kol-toolbar': {
		elements: {
			item: {
				modifiers: null;
			};
		};
		modifiers: Set<'orientation-horizontal' | 'orientation-vertical'>;
	};
	'kol-tooltip': {
		elements: {
			arrow: {
				modifiers: null;
			};
			content: {
				modifiers: null;
			};
			floating: {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-tree': {
		elements: {
			'treeview-navigation': {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-tree-item': {
		elements: {
			children: {
				modifiers: null;
			};
			link: {
				modifiers: Set<'active' | 'first-level'>;
			};
			'link-inner': {
				modifiers: null;
			};
			text: {
				modifiers: null;
			};
			'toggle-button': {
				modifiers: null;
			};
			'toggle-button-icon': {
				modifiers: null;
			};
			'toggle-button-placeholder': {
				modifiers: null;
			};
		};
		modifiers: null;
	};
	'kol-version': {
		modifiers: null;
	};
};

/**
 * Create the central BEM generator instance
 * This single instance is used across all components
 */
export const bem = generateBemClassNames<KoliBriComponentsBemSchema>();

/**
 * Export the complete BEM schema for reuse
 * to generate SCSS files in themes.
 */
const BEM: KoliBriComponentsBemSchema = {
	'kol-abbr': {
		modifiers: new Set(['has-label']),
	},
	'kol-accordion': {
		elements: {
			content: { modifiers: null },
			heading: { modifiers: null },
			wrapper: { modifiers: null },
			'wrapper-animation': { modifiers: null },
		},
		modifiers: new Set(['disabled', 'open']),
	},
	'kol-alert': {
		elements: {
			closer: { modifiers: null },
			heading: { modifiers: new Set(['h0', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6']) },
			icon: { modifiers: null },
			content: { modifiers: null },
			container: { modifiers: null },
		},
		modifiers: new Set(['hasCloser', 'type-default', 'type-error', 'type-info', 'type-success', 'type-warning', 'variant-card', 'variant-msg']),
	},
	'kol-avatar': {
		elements: {
			image: { modifiers: null },
			initials: { modifiers: null },
		},
		modifiers: null,
	},
	'kol-badge': {
		elements: {
			label: { modifiers: null },
			'smart-button': { modifiers: null },
		},
		modifiers: new Set(['has-smart-button']),
	},
	'kol-breadcrumb': {
		elements: {
			icon: { modifiers: null },
			link: { modifiers: null },
			list: { modifiers: null },
			'list-element': { modifiers: null },
			'list-element-span': { modifiers: null },
			separator: { modifiers: null },
		},
		modifiers: null,
	},
	'kol-button': {
		elements: {
			'interactive-element': { modifiers: null },
			text: { modifiers: null },
			tooltip: { modifiers: null },
		},
		modifiers: new Set(['disabled', 'hide-label', 'inline', 'standalone']),
	},
	'kol-card': {
		elements: {
			'close-button': { modifiers: null },
			content: { modifiers: null },
			header: { modifiers: null },
			image: { modifiers: null },
			link: { modifiers: null },
		},
		modifiers: null,
	},
	'kol-checkbox': {
		elements: {
			'field-control': { modifiers: new Set(['checked', 'indeterminate', 'variant-button', 'variant-default', 'variant-switch']) },
		},
		modifiers: new Set(['checked', 'indeterminate', 'label-align-left', 'label-align-right', 'variant-button', 'variant-default', 'variant-switch']),
	},
	'kol-checkbox-control': {
		elements: {
			icon: { modifiers: null },
			input: { modifiers: null },
		},
		modifiers: new Set([
			'checked',
			'default',
			'disabled',
			'error',
			'indeterminate',
			'info',
			'required',
			'success',
			'touched',
			'variant-button',
			'variant-default',
			'variant-switch',
			'warning',
		]),
	},
	'kol-close-button': {
		modifiers: null,
	},
	'kol-combobox': {
		elements: {
			delete: { modifiers: null },
			group: { modifiers: null },
		},
		modifiers: new Set(['open']),
	},
	'kol-combobox-toggle': {
		modifiers: null,
	},
	'kol-custom-suggestions-option': {
		modifiers: new Set(['active', 'disabled']),
	},
	'kol-custom-suggestions-options-group': {
		modifiers: new Set(['cursor-hidden', 'open']),
	},
	'kol-custom-suggestions-toggle': {
		modifiers: new Set(['disabled']),
	},
	'kol-details': {
		elements: {
			content: { modifiers: null },
			heading: { modifiers: null },
			wrapper: { modifiers: null },
			'wrapper-animation': { modifiers: null },
		},
		modifiers: new Set(['disabled', 'open']),
	},
	'kol-dialog': {
		elements: {
			blank: { modifiers: null },
			card: { modifiers: null },
		},
		modifiers: null,
	},
	'kol-drawer': {
		elements: {
			content: { modifiers: null },
			dialog: { modifiers: null },
			wrapper: { modifiers: new Set(['bottom', 'is-closing', 'left', 'open', 'right', 'top']) },
		},
		modifiers: null,
	},
	'kol-field-control': {
		elements: {
			hint: { modifiers: null },
			input: { modifiers: null },
			label: { modifiers: new Set(['visually-hidden']) },
			'label-text': { modifiers: null },
		},
		modifiers: new Set([
			'default',
			'disabled',
			'error',
			'hide-label',
			'info',
			'label-align-left',
			'label-align-right',
			'read-only',
			'required',
			'success',
			'touched',
			'warning',
		]),
	},
	'kol-form': {
		elements: {
			alert: { modifiers: null },
			form: { modifiers: null },
			link: { modifiers: null },
			'mandatory-fields-hint': { modifiers: null },
		},
		modifiers: null,
	},
	'kol-form-field': {
		elements: {
			counter: { modifiers: null },
			hint: { modifiers: null },
			input: { modifiers: new Set(['orientation-horizontal', 'orientation-vertical']) },
			label: { modifiers: new Set(['legend']) },
			'label-text': { modifiers: null },
			msg: { modifiers: null },
			tooltip: { modifiers: null },
		},
		modifiers: new Set([
			'default',
			'disabled',
			'error',
			'hidden-msg',
			'hide-label',
			'info',
			'msg-type-default',
			'msg-type-error',
			'msg-type-info',
			'msg-type-success',
			'msg-type-warning',
			'radio',
			'read-only',
			'required',
			'success',
			'touched',
			'warning',
		]),
	},
	'kol-heading': {
		modifiers: new Set(['group']),
	},
	'kol-headline': {
		modifiers: new Set(['group', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'primary', 'secondary', 'single', 'strong']),
	},
	'kol-icon': {
		elements: {
			icon: { modifiers: null },
		},
		modifiers: null,
	},
	'kol-image': {
		modifiers: null,
	},
	'kol-input': {
		modifiers: new Set(['default', 'disabled', 'error', 'info', 'readonly', 'required', 'success', 'touched', 'warning']),
	},
	'kol-input-color': {
		elements: {
			input: { modifiers: new Set(['color']) },
		},
		modifiers: null,
	},
	'kol-input-container': {
		elements: {
			adornment: { modifiers: new Set(['end', 'start']) },
			button: { modifiers: null },
			container: { modifiers: null },
			filename: { modifiers: new Set(['has-file']) },
			icon: { modifiers: null },
			'smart-button': { modifiers: null },
		},
		modifiers: new Set(['default', 'disabled', 'error', 'info', 'is-dragover', 'success', 'warning']),
	},
	'kol-input-date': {
		modifiers: null,
	},
	'kol-input-email': {
		modifiers: null,
	},
	'kol-input-file': {
		modifiers: null,
	},
	'kol-input-number': {
		elements: {
			'step-button': { modifiers: null },
		},
		modifiers: null,
	},
	'kol-input-password': {
		elements: {
			'password-toggle-button': { modifiers: null },
		},
		modifiers: null,
	},
	'kol-input-radio': {
		elements: {
			input: { modifiers: null },
		},
		modifiers: new Set(['checked', 'default', 'disabled', 'error', 'info', 'required', 'success', 'touched', 'warning']),
	},
	'kol-input-range': {
		elements: {
			input: { modifiers: new Set(['number', 'range']) },
			'inputs-wrapper': { modifiers: null },
		},
		modifiers: null,
	},
	'kol-input-text': {
		elements: {
			'clear-button': { modifiers: new Set(['hidden']) },
		},
		modifiers: null,
	},
	'kol-kolibri': {
		elements: {
			text: { modifiers: null },
		},
		modifiers: null,
	},
	'kol-link': {
		elements: {
			'interactive-element': { modifiers: null },
			icon: { modifiers: null },
			text: { modifiers: null },
			tooltip: { modifiers: null },
		},
		modifiers: new Set(['disabled', 'external-link', 'hide-label', 'inline', 'standalone']),
	},
	'kol-meter': {
		elements: {
			bar: { modifiers: null },
			'bar-background': { modifiers: null },
			'bar-border': { modifiers: null },
			'bar-fill': { modifiers: new Set(['critical', 'optimum', 'suboptimal']) },
			'bar-label': { modifiers: null },
			'bar-state': { modifiers: new Set(['critical', 'optimum', 'suboptimal']) },
			'bar-track': { modifiers: null },
			unit: { modifiers: null },
			value: { modifiers: null },
			'value-unit': { modifiers: null },
		},
		modifiers: new Set(['vertical']),
	},
	'kol-modal': {
		elements: {
			blank: { modifiers: null },
			card: { modifiers: null },
		},
		modifiers: null,
	},
	'kol-nav': {
		elements: {
			compact: { modifiers: null },
			entry: { modifiers: new Set(['button', 'collapsible', 'link']) },
			'entry-wrapper': { modifiers: null },
			list: { modifiers: new Set(['nested', 'vertical']) },
			'list-item': { modifiers: new Set(['active', 'expanded', 'has-children']) },
			navigation: { modifiers: null },
			'toggle-button': { modifiers: null },
		},
		modifiers: new Set(['is-compact']),
	},
	'kol-pagination': {
		elements: {
			button: { modifiers: new Set(['first', 'last', 'next', 'numbers', 'previous', 'selected']) },
			entries: { modifiers: null },
			navigation: { modifiers: null },
			'navigation-list': { modifiers: null },
			'page-size-select': { modifiers: null },
			separator: { modifiers: null },
		},
		modifiers: null,
	},
	'kol-popover': {
		elements: {
			arrow: {
				modifiers: new Set(['top', 'right', 'bottom', 'left']),
			},
		},
		modifiers: null,
	},
	'kol-popover-button': {
		elements: {
			popover: { modifiers: null },
		},
		modifiers: new Set(['inline', 'open']),
	},
	'kol-progress': {
		elements: {
			bar: { modifiers: null },
			'bar-background': { modifiers: null },
			'bar-border': { modifiers: null },
			'bar-label': { modifiers: null },
			'bar-progress': { modifiers: null },
			'bar-unit': { modifiers: null },
			'bar-value': { modifiers: null },
			cycle: { modifiers: null },
			'cycle-background': { modifiers: null },
			'cycle-border': { modifiers: null },
			'cycle-label': { modifiers: null },
			'cycle-progress': { modifiers: null },
			'cycle-text': { modifiers: null },
			'cycle-value': { modifiers: null },
			'cycle-whitespace': { modifiers: null },
		},
		modifiers: null,
	},
	'kol-quote': {
		elements: {
			blockquote: { modifiers: null },
			cite: { modifiers: null },
			figcaption: { modifiers: null },
			quote: { modifiers: null },
		},
		modifiers: new Set(['block', 'inline']),
	},
	'kol-select': {
		elements: {
			optgroup: { modifiers: new Set(['disabled']) },
			option: { modifiers: new Set(['disabled', 'selected']) },
		},
		modifiers: new Set(['default', 'disabled', 'error', 'info', 'required', 'success', 'touched', 'warning']),
	},
	'kol-single-select': {
		elements: {
			delete: { modifiers: null },
			group: { modifiers: null },
			'no-results-message': { modifiers: null },
			picker: { modifiers: new Set(['open']) },
			placeholder: { modifiers: null },
			search: { modifiers: null },
			'search-clear': { modifiers: null },
			'search-input': { modifiers: null },
			'search-label': { modifiers: null },
			sizer: { modifiers: null },
			'sizer-label': { modifiers: null },
			value: { modifiers: null },
		},
		modifiers: new Set(['open']),
	},
	'kol-skip-nav': {
		elements: {
			list: { modifiers: null },
			'list-item': { modifiers: null },
		},
		modifiers: null,
	},
	'kol-span': {
		elements: {
			container: { modifiers: null },
			icon: { modifiers: new Set(['bottom', 'left', 'right', 'top']) },
			label: { modifiers: null },
			slot: { modifiers: null },
		},
		modifiers: new Set(['has-badge', 'hide-label']),
	},
	'kol-spin': {
		elements: {
			loader: { modifiers: null },
			spinner: { modifiers: new Set(['cycle', 'dot', 'none']) },
			'spinner-element': { modifiers: new Set(['1', '2', '3', 'neutral']) },
		},
		modifiers: null,
	},
	'kol-split-button': {
		elements: {
			button: { modifiers: null },
			'horizontal-line': { modifiers: null },
			root: { modifiers: null },
			'secondary-button': { modifiers: null },
		},
		modifiers: null,
	},
	'kol-table': {
		elements: {
			body: { modifiers: null },
			caption: { modifiers: null },
			cell: {
				modifiers: new Set([
					'actions',
					'align-center',
					'align-justify',
					'align-left',
					'align-right',
					'ascending',
					'body',
					'descending',
					'header',
					'none',
					'other',
					'selection',
					'states',
					'sticky-left',
					'sticky-right',
				]),
			},
			'cell-actions': { modifiers: null },
			'cell-states': { modifiers: null },
			'focus-element': { modifiers: null },
			footer: { modifiers: null },
			head: { modifiers: null },
			'head-row': { modifiers: null },
			loader: { modifiers: new Set(['shown']) },
			'loader-cell': { modifiers: null },
			row: { modifiers: new Set(['body', 'footer']) },
			'scroll-container': { modifiers: null },
			selection: { modifiers: new Set(['checked', 'indeterminate']) },
			'selection-icon': { modifiers: null },
			'selection-input': { modifiers: new Set(['checkbox', 'radio']) },
			'selection-input-tooltip': { modifiers: null },
			'selection-label': { modifiers: new Set(['disabled']) },
			settings: { modifiers: null },
			sort: { modifiers: null },
			'sort-button': { modifiers: null },
			'sort-order': { modifiers: null },
			spacer: { modifiers: new Set(['foot', 'head']) },
			'spacer-line': { modifiers: new Set(['foot', 'head']) },
			table: { modifiers: null },
		},
		modifiers: null,
	},
	'kol-table-settings': {
		elements: {
			actions: { modifiers: null },
			column: { modifiers: null },
			'column-label': { modifiers: null },
			columns: { modifiers: null },
			content: { modifiers: null },
			'error-message': { modifiers: null },
		},
		modifiers: null,
	},
	'kol-table-stateful': {
		elements: {
			pagination: { modifiers: new Set(['both', 'bottom', 'top']) },
			'pagination-wrapper': { modifiers: null },
		},
		modifiers: null,
	},
	'kol-tabs': {
		elements: {
			'button-create': { modifiers: null },
			'button-group': { modifiers: null },
			content: { modifiers: null },
			tab: { modifiers: null },
			tablist: { modifiers: null },
		},
		modifiers: new Set(['align-bottom', 'align-left', 'align-right', 'align-top']),
	},
	'kol-textarea': {
		modifiers: new Set(['default', 'disabled', 'error', 'info', 'readonly', 'required', 'success', 'touched', 'warning']),
	},
	'kol-toolbar': {
		elements: {
			item: { modifiers: null },
		},
		modifiers: new Set(['orientation-horizontal', 'orientation-vertical']),
	},
	'kol-tooltip': {
		elements: {
			arrow: { modifiers: null },
			content: { modifiers: null },
			floating: { modifiers: null },
		},
		modifiers: null,
	},
	'kol-tree': {
		elements: {
			'treeview-navigation': { modifiers: null },
		},
		modifiers: null,
	},
	'kol-tree-item': {
		elements: {
			children: { modifiers: null },
			link: { modifiers: new Set(['active', 'first-level']) },
			'link-inner': { modifiers: null },
			text: { modifiers: null },
			'toggle-button': { modifiers: null },
			'toggle-button-icon': { modifiers: null },
			'toggle-button-placeholder': { modifiers: null },
		},
		modifiers: null,
	},
	'kol-version': {
		modifiers: null,
	},
};

export { BEM };
