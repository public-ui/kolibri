/**
 * Reads the current field values of a rendered KoliBri form. The templates that bind their
 * inputs in a controlled way (React Hook Form, v-model) collect the values from their own
 * state instead — this helper serves the uncontrolled templates (html, astro, angular).
 *
 * The values come from the hidden form-associated elements that KoliBri appends to each
 * input's host when the app registers with `reflectInputValues: true`.
 */
export const readFormValues = (formHost, fields) => {
    const values = {};
    for (const field of fields) {
        const host = formHost.querySelector(`#field-${field.name}`);
        const associated = host?.querySelector('[data-form-associated]');
        const mirrored = associated?.getAttribute('value') ?? '';
        switch (field.kind) {
            case 'checkbox': {
                values[field.name] = mirrored === 'true';
                break;
            }
            case 'file': {
                values[field.name] = associated instanceof HTMLInputElement && associated.type === 'file' ? (associated.files?.[0]?.name ?? '') : '';
                break;
            }
            case 'number': {
                values[field.name] = mirrored === '' ? '' : Number(mirrored);
                break;
            }
            case 'range': {
                values[field.name] = mirrored === '' ? field.min : Number(mirrored);
                break;
            }
            case 'select': {
                const selected = associated?.querySelectorAll('option[selected]');
                values[field.name] = selected && selected.length > 0 ? (selected.item(0).getAttribute('value') ?? '') : '';
                break;
            }
            default: {
                values[field.name] = mirrored;
            }
        }
    }
    return values;
};
