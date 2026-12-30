import fs from 'fs';

import { MARKUP_EXTENSIONS } from '../../../../types';
import { filterFilesByExt, isTagKebabCaseRegExp, logAndCreateError, MODIFIED_FILES } from '../../../shares/reuse';
import { AbstractTask, TaskOptions } from '../../abstract-task';

type VariantRewrite = {
	/** The `_variant` value that switches the checkbox into the dedicated component. */
	variant: 'button' | 'switch';
	/** The tag of the dedicated component, in kebab case. */
	newTagKebabCase: string;
	/** The tag of the dedicated component, in capital case for JSX. */
	newTagCapitalCase: string;
};

const VARIANT_REWRITES: VariantRewrite[] = [
	{ variant: 'switch', newTagKebabCase: 'kol-switch', newTagCapitalCase: 'KolSwitch' },
	{ variant: 'button', newTagKebabCase: 'kol-toggle-button', newTagCapitalCase: 'KolToggleButton' },
];

/** The mapped `_variant` attribute; it is removed from the renamed tags only. */
const REMOVE_VARIANT_ATTRIBUTE_REG_EXP = /\s+_variant=(?:"(?:button|switch)"|'(?:button|switch)')/g;

/**
 * The attributes of an opening tag. Quoted values and JSX expressions (braces nested up to three deep)
 * may contain `>`.
 */
const ATTRIBUTES = `(?:[^>"'{}]|"[^"]*"|'[^']*'|\\{(?:[^{}]|\\{(?:[^{}]|\\{[^{}]*\\})*\\})*\\})*?`;

/** The names between the braces of an import from a KoliBri package. */
const NAMED_IMPORTS_REG_EXP = /(?<=\bimport\b[^;{}]*\{)([^{}]*)(?=\}\s*from\s*["']@public-ui\/)/g;

/** Imports the dedicated components the renamed tags use, and drops the checkbox import if nothing else uses it. */
function updateImports(content: string): string {
	const code = content.replace(NAMED_IMPORTS_REG_EXP, '');
	return content.replace(NAMED_IMPORTS_REG_EXP, (names: string) => {
		const components = VARIANT_REWRITES.map(({ newTagCapitalCase }) => newTagCapitalCase).filter(
			(name) => new RegExp(`<${name}\\b`).test(code) && !new RegExp(`\\b${name}\\b`).test(names),
		);
		if (/\bKolInputCheckbox\b/.test(code)) {
			components.unshift('KolInputCheckbox');
		}
		return components.length > 0 ? names.replace(/\bKolInputCheckbox\b(?!\s+as\b)/, components.join(', ')) : names;
	});
}

/**
 * Rewrites `<kol-input-checkbox _variant="switch">` and `_variant="button"` into the dedicated
 * component tags `kol-switch` and `kol-toggle-button`, in markup and in JSX including the imports. Bound
 * `_variant={expression}` values are not covered.
 */
export class RenameCheckboxVariantToTagNameTask extends AbstractTask {
	private constructor(identifier: string, description: string, versionRange: string, options: TaskOptions = {}) {
		super(identifier, description, MARKUP_EXTENSIONS, versionRange, [], options);

		for (const { newTagKebabCase } of VARIANT_REWRITES) {
			if (!isTagKebabCaseRegExp.test(newTagKebabCase)) {
				throw logAndCreateError(`New tag "${newTagKebabCase}" is not in kebab case.`);
			}
		}
	}

	public static getInstance(versionRange: string, options: TaskOptions = { appliesSinceMajor: 6 }): RenameCheckboxVariantToTagNameTask {
		const identifier = 'kol-input-checkbox-rename-variant-to-dedicated-tag';
		if (!this.instances.has(identifier)) {
			this.instances.set(
				identifier,
				new RenameCheckboxVariantToTagNameTask(
					identifier,
					'Rename the kol-input-checkbox variants switch and button to the dedicated component tags',
					versionRange,
					options,
				),
			);
		}
		return this.instances.get(identifier) as RenameCheckboxVariantToTagNameTask;
	}

	public run(baseDir: string): void {
		filterFilesByExt(baseDir, MARKUP_EXTENSIONS).forEach((file) => {
			const content = fs.readFileSync(file, 'utf8');
			let newContent = content;

			for (const { variant, newTagKebabCase, newTagCapitalCase } of VARIANT_REWRITES) {
				/**
				 * Renames the custom element tag and the JSX component tag of matching variants only,
				 * including the closing tag of a paired element. A checkbox nests no other checkbox,
				 * so the lazy pair match is safe.
				 */
				newContent = newContent.replace(
					new RegExp(`<kol-input-checkbox\\b(${ATTRIBUTES})(\\/>|>[\\s\\S]*?<\\/kol-input-checkbox>)`, 'g'),
					(match, attributes: string, rest: string) =>
						new RegExp(`\\s_variant=["']${variant}["']`).test(attributes)
							? `<${newTagKebabCase}${attributes.replace(REMOVE_VARIANT_ATTRIBUTE_REG_EXP, '')}${rest.replace('kol-input-checkbox', newTagKebabCase)}`
							: match,
				);
				newContent = newContent.replace(
					new RegExp(`<KolInputCheckbox\\b(${ATTRIBUTES})(\\/>|>[\\s\\S]*?<\\/KolInputCheckbox>)`, 'g'),
					(match, attributes: string, rest: string) =>
						new RegExp(`\\s_variant=["']${variant}["']`).test(attributes)
							? `<${newTagCapitalCase}${attributes.replace(REMOVE_VARIANT_ATTRIBUTE_REG_EXP, '')}${rest.replace('KolInputCheckbox', newTagCapitalCase)}`
							: match,
				);
			}

			if (content !== newContent) {
				MODIFIED_FILES.add(file);
				fs.writeFileSync(file, updateImports(newContent));
			}
		});
	}
}
