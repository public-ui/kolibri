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
        title: 'Accessible by default',
    },
    {
        description: 'Fields behave like native inputs: value, checked and input events. Form libraries bind directly.',
        title: 'Forms without recipes',
    },
    {
        description: 'Labels, focus, error list and keyboard support come from KoliBri — BITV and WCAG included.',
        title: 'Accessible out of the box',
    },
    {
        description: 'Web components work everywhere: React, Vue, Angular, Astro or plain HTML — this app exists in every flavor.',
        title: 'Framework agnostic',
    },
];
const METRICS = [
    { icon: 'kolicon-kolibri', label: 'Accessible components', value: '68' },
    { icon: 'kolicon-check', label: 'Standards covered', value: 'WCAG 2.2 AA' },
    { icon: 'kolicon-settings', label: 'German regulation', value: 'BITV 2.0' },
    { icon: 'kolicon-link', label: 'Integrations', value: '14' },
];
const NPM_CHIP = 'npm create kolibri@latest -- --template react';
const element = (tag, className) => {
    const node = document.createElement(tag);
    if (className) {
        node.className = className;
    }
    return node;
};
const kol = (tag, className) => element(tag, className);
const text = (value) => document.createTextNode(value);
const heroBadge = (label) => {
    const badge = element('span', 'app-hero-badge');
    badge.append(text(label));
    return badge;
};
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
 * Renders the complete showcase into the given root element: hero with badges, npm chip and
 * dark mode switch, metrics, features, the 16-field contact form with validation and error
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
    /* Hero ----------------------------------------------------------------- */
    const hero = element('section', 'app-hero app-container');
    const badges = element('div', 'app-hero-badges');
    badges.append(heroBadge('KoliBri 5'), heroBadge('14 templates'), heroBadge('WCAG 2.2 + BITV 2.0'));
    const switchWrap = element('label', 'app-hero-switch');
    const darkSwitch = kol('kol-input-checkbox');
    darkSwitch.id = 'dark-switch';
    darkSwitch._label = 'Dark mode';
    darkSwitch._variant = 'switch';
    darkSwitch._checked = scheme === 'dark';
    darkSwitch._on = {
        onChange: (event, value) => {
            const next = value === true ? 'dark' : 'light';
            applyColorScheme(next);
        },
    };
    switchWrap.append(darkSwitch);
    const heroTitle = element('h1', 'app-hero-title');
    heroTitle.append(text('KoliBri '), element('span', 'app-hero-heart-mark'), text(' your framework.'));
    const heroText = element('p');
    heroText.append(text(`Accessible web components as native elements: ${FIELD_COUNT} fields, client-side validation and an accessible confirmation dialog — props, events and bindings work like with plain HTML.`));
    const heroActions = element('div', 'app-hero-actions');
    const heroButton = kol('kol-button');
    heroButton._label = 'Go to the form';
    heroButton._variant = 'primary';
    heroButton._on = { onClick: () => document.querySelector('#form')?.scrollIntoView({ behavior: 'smooth' }) };
    const heroChip = element('code', 'app-hero-chip');
    heroChip.append(text(NPM_CHIP));
    heroActions.append(heroButton, heroChip);
    hero.append(badges, switchWrap, heroTitle, heroText, heroActions);
    /* Metrics + features ---------------------------------------------------- */
    const metrics = element('div', 'app-metrics app-container');
    for (const item of METRICS) {
        const block = element('div', 'app-metric');
        const label = element('span', 'app-metric-label');
        label.append(text(item.label));
        const icon = kol('kol-icon', 'app-metric-icon');
        icon._label = `${item.label} icon`;
        icon._icons = item.icon;
        label.append(icon);
        const value = element('span', 'app-metric-value');
        value.append(text(item.value));
        block.append(label, value);
        metrics.append(block);
    }
    const features = element('section', 'app-section app-container');
    features.id = 'features';
    const featuresTitle = element('h2', 'app-section-title');
    featuresTitle.append(text('What the library brings'));
    const featuresGrid = element('div', 'app-features');
    for (const item of FEATURES) {
        const block = element('article', 'app-feature');
        const heading = element('h3');
        heading.append(text(item.title));
        const paragraph = element('p');
        paragraph.append(text(item.description));
        block.append(heading, paragraph);
        featuresGrid.append(block);
    }
    features.append(featuresTitle, featuresGrid);
    /* Form ------------------------------------------------------------------ */
    const values = {};
    const formSection = element('section', 'app-section app-container');
    formSection.id = 'form';
    const formTitle = element('h2', 'app-section-title');
    formTitle.append(text('A form with 16 fields'));
    const formIntro = element('p', 'app-section-intro');
    formIntro.append(text('Required fields, patterns, an accessible error list and a confirmation dialog — submit empty first, then valid.'));
    const kolForm = kol('kol-form');
    kolForm._on = {
        onSubmit: () => {
            Object.assign(values, readFormValues(kolForm, FIELDS));
            const fieldErrors = validateForm(values);
            kolForm._errorList = fieldErrors.map((entry) => ({ message: entry.message, selector: `#field-${entry.name}` }));
            for (const field of FIELDS) {
                const input = kolForm.querySelector(`#field-${field.name}`);
                if (input) {
                    const error = fieldErrors.find((entry) => entry.name === field.name);
                    input._msg = error ? { _type: 'error', _description: error.message } : '';
                }
            }
            if (fieldErrors.length === 0) {
                dialogTable._data = createDialogRows(values);
                void dialog.showModal();
            }
            else {
                void kolForm.focusErrorList?.();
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
    root.append(hero, metrics, features, formSection, dialog, footer);
};
