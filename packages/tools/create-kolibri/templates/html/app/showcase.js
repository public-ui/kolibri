/**
 * Framework-free renderer of the showcase page. The html and astro templates call
 * `buildShowcase` with their app root after the KoliBri components are registered. All
 * KoliBri props are set as element properties, so complex values (arrays, callbacks) work
 * the same way as in the framework templates.
 */
import { readFormValues } from './form-values.js';
import { FIELDS, FIELD_COUNT, applyColorScheme, createDialogRows, initColorScheme, validateForm, } from './model.js';
const FEATURES = [
    {
        description: 'Every component ships WCAG 2.2 and BITV 2.0 compliant markup, keyboard support and ARIA wiring out of the box.',
        icon: 'kolicon-check',
        title: 'Accessible by default',
    },
    {
        description: 'A full light and dark palette comes with the default theme, switched by one property and rendered with light-dark().',
        icon: 'kolicon-settings',
        title: 'Themeable to the core',
    },
    {
        description: 'Web components work everywhere: React, Vue, Angular, Astro or plain HTML — this app exists in every flavor.',
        icon: 'kolicon-link',
        title: 'Framework agnostic',
    },
    {
        description: 'Client-side validation with an accessible error list and a confirmation dialog, ready to copy into real projects.',
        icon: 'kolicon-alert-success',
        title: 'Forms done right',
    },
];
const METRICS = [
    { label: 'Accessible components', value: '68' },
    { label: 'Standards covered', value: 'WCAG 2.2 AA' },
    { label: 'German regulation', value: 'BITV 2.0' },
    { label: 'Color schemes', value: '2' },
];
const element = (tag, className) => {
    const node = document.createElement(tag);
    if (className) {
        node.className = className;
    }
    return node;
};
const kol = (tag, className) => element(tag, className);
const text = (value) => document.createTextNode(value);
/**
 * Maps a field of the shared model to its KoliBri input element with the current error state.
 */
const createFieldElement = (field, error) => {
    const tag = field.kind === 'select' ? 'kol-select' : field.kind === 'textarea' ? 'kol-textarea' : `kol-input-${field.kind}`;
    const input = kol(tag);
    // The host id attribute keeps the field addressable for the error list links and tests.
    input.id = `field-${field.name}`;
    input._id = `field-${field.name}`;
    input._name = field.name;
    input._label = field.label;
    input._touched = true;
    if (field.required) {
        input._required = field.required;
    }
    if (field.hint) {
        input._hint = field.hint;
    }
    if (error) {
        input._msg = { _type: 'error', _description: error.message };
    }
    switch (field.kind) {
        case 'checkbox': {
            input._checked = false;
            break;
        }
        case 'number': {
            input._min = field.min;
            input._max = field.max;
            break;
        }
        case 'radio': {
            input._options = field.options;
            break;
        }
        case 'range': {
            input._min = field.min;
            input._max = field.max;
            if (typeof field.step === 'number') {
                input._step = field.step;
            }
            input._value = field.min;
            break;
        }
        case 'select': {
            input._options = field.options;
            break;
        }
        case 'textarea': {
            input._rows = field.rows;
            break;
        }
    }
    return input;
};
/**
 * Renders the complete showcase into the given root element: header with color scheme
 * toggle, hero, metrics, features, the 16-field contact form with validation and error
 * list, and the confirmation dialog with a data table.
 */
export const buildShowcase = (root) => {
    const scheme = initColorScheme();
    /* Confirmation dialog, built first because the form submit opens it. */
    const dialog = kol('kol-dialog');
    dialog._label = 'Submitted data';
    dialog._variant = 'card';
    dialog._width = '42rem';
    const dialogTable = kol('kol-table-stateful');
    dialogTable._label = 'Submitted data';
    dialogTable._headers = {
        horizontal: [
            [
                { key: 'label', label: 'Field' },
                { key: 'value', label: 'Value' },
            ],
        ],
    };
    dialogTable._data = [];
    const dialogBody = element('div', 'app-dialog-body');
    const dialogClose = kol('kol-button');
    dialogClose._label = 'Close';
    dialogClose._variant = 'primary';
    dialogClose._on = { onClick: () => void dialog.close() };
    dialogBody.append(dialogTable, dialogClose);
    dialog.append(dialogBody);
    /* Header --------------------------------------------------------------- */
    const header = element('header', 'app-header');
    const headerInner = element('div', 'app-container app-header-inner');
    const brand = element('a', 'app-brand');
    brand.href = './';
    const logo = kol('kol-kolibri');
    logo._labeled = false;
    brand.append(logo, text('KoliBri'));
    const nav = element('nav', 'app-header-nav');
    const navFeatures = kol('kol-link');
    navFeatures._label = 'Features';
    navFeatures._href = '#features';
    const navForm = kol('kol-link');
    navForm._label = 'Contact form';
    navForm._href = '#form';
    const toggleButton = kol('kol-button');
    toggleButton._label = 'Switch color scheme';
    toggleButton._variant = 'ghost';
    toggleButton._on = {
        onClick: () => {
            const next = document.documentElement.style.colorScheme === 'dark' ? 'light' : 'dark';
            applyColorScheme(next);
        },
    };
    nav.append(navFeatures, navForm, toggleButton);
    headerInner.append(brand, nav);
    header.append(headerInner);
    /* Hero ----------------------------------------------------------------- */
    const hero = element('section', 'app-hero app-container');
    const heroTitle = element('h1', 'app-hero-title');
    heroTitle.append(text('Accessible forms without the busywork.'));
    const heroText = element('p');
    heroText.append(text(`This app is a starting point built with KoliBri — ${FIELD_COUNT} fields, client-side validation and an accessible confirmation dialog, in your framework of choice.`));
    const heroActions = element('div', 'app-hero-actions');
    const heroButton = kol('kol-button');
    heroButton._label = 'Open the contact form';
    heroButton._variant = 'primary';
    heroButton._icons = 'kolicon-chevron-down';
    heroButton._on = { onClick: () => document.querySelector('#form')?.scrollIntoView({ behavior: 'smooth' }) };
    const heroLink = kol('kol-link-button');
    heroLink._label = 'Read the documentation';
    heroLink._href = 'https://public-ui.github.io';
    heroLink._target = '_blank';
    heroLink._variant = 'secondary';
    heroLink._icons = 'kolicon-link-external';
    heroActions.append(heroButton, heroLink);
    hero.append(heroTitle, heroText, heroActions);
    /* Metrics + features ---------------------------------------------------- */
    const metrics = element('div', 'app-metrics app-container');
    for (const item of METRICS) {
        const block = element('div', 'app-metric');
        const value = element('span', 'app-metric-value');
        value.append(text(item.value));
        const label = element('span', 'app-metric-label');
        label.append(text(item.label));
        block.append(value, label);
        metrics.append(block);
    }
    const features = element('section', 'app-section app-container');
    features.id = 'features';
    const featuresTitle = element('h2', 'app-section-title');
    featuresTitle.append(text('What KoliBri brings with it'));
    const featuresGrid = element('div', 'app-features');
    for (const item of FEATURES) {
        const block = element('article', 'app-feature');
        const icon = kol('kol-icon', 'app-feature-icon');
        icon._label = `${item.title} icon`;
        icon._icons = item.icon;
        const heading = element('h3');
        heading.append(text(item.title));
        const paragraph = element('p');
        paragraph.append(text(item.description));
        block.append(icon, heading, paragraph);
        featuresGrid.append(block);
    }
    features.append(featuresTitle, featuresGrid);
    /* Form ------------------------------------------------------------------ */
    const values = {};
    const formSection = element('section', 'app-section app-container');
    formSection.id = 'form';
    const formTitle = element('h2', 'app-section-title');
    formTitle.append(text('Contact form'));
    const formIntro = element('p', 'app-section-intro');
    formIntro.append(text('Every field is a real KoliBri component. Submitting validates all fields, shows an accessible error list and opens the confirmation dialog.'));
    const kolForm = kol('kol-form');
    kolForm._on = {
        onSubmit: () => {
            Object.assign(values, readFormValues(kolForm, FIELDS));
            const fieldErrors = validateForm(values);
            const errorMap = new Map(fieldErrors.map((entry) => [entry.name, entry]));
            kolForm._errorList = fieldErrors.map((entry) => ({ message: entry.message, selector: `#field-${entry.name}` }));
            for (const field of FIELDS) {
                const input = kolForm.querySelector(`#field-${field.name}`);
                if (input) {
                    const error = errorMap.get(field.name);
                    input._msg = error ? { _type: 'error', _description: error.message } : '';
                }
            }
            if (fieldErrors.length === 0) {
                dialogTable._data = createDialogRows(values);
                void dialog.showModal();
            }
        },
    };
    const formGrid = element('div', 'app-form-grid');
    for (const [index, field] of FIELDS.entries()) {
        const wrapper = element('div', index >= 12 ? 'app-form-wide' : '');
        wrapper.append(createFieldElement(field, undefined));
        formGrid.append(wrapper);
    }
    const actions = element('div', 'app-form-actions');
    const submitButton = kol('kol-button');
    submitButton._label = 'Send message';
    submitButton._type = 'submit';
    submitButton._variant = 'primary';
    const resetButton = kol('kol-button');
    resetButton._label = 'Reset form';
    resetButton._type = 'reset';
    resetButton._variant = 'secondary';
    actions.append(submitButton, resetButton);
    kolForm.append(formGrid, actions);
    formSection.append(formTitle, formIntro, kolForm);
    /* Footer ----------------------------------------------------------------- */
    const footer = element('footer', 'app-footer');
    const footerInner = element('div', 'app-container app-footer-inner');
    const footerDocs = kol('kol-link');
    footerDocs._label = 'Documentation';
    footerDocs._href = 'https://public-ui.github.io';
    footerDocs._target = '_blank';
    const footerNote = element('span');
    footerNote.append(text('Built with KoliBri — the accessible HTML standard.'));
    const footerRepo = kol('kol-link');
    footerRepo._label = 'Source code';
    footerRepo._href = 'https://github.com/public-ui/kolibri';
    footerRepo._target = '_blank';
    footerInner.append(footerDocs, footerNote, footerRepo);
    footer.append(footerInner);
    root.append(header, hero, metrics, features, formSection, dialog, footer);
};
