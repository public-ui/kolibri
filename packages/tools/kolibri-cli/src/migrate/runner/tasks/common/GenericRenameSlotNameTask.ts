import fs from 'fs';

import { COMPONENT_FILE_EXTENSIONS, FileExtension, MARKUP_EXTENSIONS } from '../../../../types';
import { getInlineTemplates, toFileEdits } from '../../../shares/inline-templates';
import { filterFilesByExt, isKebabCaseRegExp, isTagKebabCaseRegExp, logAndCreateError, MODIFIED_FILES } from '../../../shares/reuse';
import { applyEdits, Edit } from '../../../shares/script';
import { findChildren } from '../../../shares/template';
import { AbstractTask, TaskOptions } from '../../abstract-task';

const TEMPLATE_FILE_EXTENSIONS: FileExtension[] = ['html', 'xhtml'];

type SlotAttributeName = 'slot' | 'data-removed-slot';

export class GenericRenameSlotNameTask extends AbstractTask {
	private readonly regExpCurlyBrackets: RegExp;
	private readonly regExpQuotationMarks: RegExp;
	private readonly regExpCurlyBracketsAndQuotationMarks: RegExp;

	protected constructor(
		identifier: string,
		description: string,
		private readonly tag: string,
		oldSlotName: string,
		private readonly newSlotName: string,
		private readonly slotAttributeName: SlotAttributeName,
		versionRange: string,
		dependentTasks?: AbstractTask[],
		options?: TaskOptions,
	) {
		super(identifier, description, MARKUP_EXTENSIONS, versionRange, dependentTasks, options);

		if (!isTagKebabCaseRegExp.test(tag)) {
			throw logAndCreateError(`Tag "${tag}" is not in kebab case.`);
		}
		if (!isKebabCaseRegExp.test(oldSlotName)) {
			throw logAndCreateError(`Slot name "${oldSlotName}" is not in kebab case.`);
		}
		if (!isKebabCaseRegExp.test(newSlotName)) {
			throw logAndCreateError(`New slot name "${newSlotName}" is not in kebab case.`);
		}

		this.regExpCurlyBrackets = new RegExp(`(data-removed-)*slot=\\{'${oldSlotName}'\\}`, 'g');
		this.regExpQuotationMarks = new RegExp(`(data-removed-)*slot="${oldSlotName}"`, 'g');
		this.regExpCurlyBracketsAndQuotationMarks = new RegExp(`(data-removed-)*slot=\\{"${oldSlotName}"\\}`, 'g');
	}

	public run(baseDir: string): void {
		filterFilesByExt(baseDir, COMPONENT_FILE_EXTENSIONS).forEach((file) => {
			const content = fs.readFileSync(file, 'utf8');
			const newContent = content
				// Replacements
				.replace(this.regExpCurlyBrackets, `${this.slotAttributeName}="${this.newSlotName}"`)
				.replace(this.regExpQuotationMarks, `${this.slotAttributeName}="${this.newSlotName}"`)
				.replace(this.regExpCurlyBracketsAndQuotationMarks, `${this.slotAttributeName}="${this.newSlotName}"`);
			if (content !== newContent) {
				MODIFIED_FILES.add(file);
				fs.writeFileSync(file, newContent);
			}
		});
		filterFilesByExt(baseDir, TEMPLATE_FILE_EXTENSIONS).forEach((file) => applyEdits(file, this.getTemplateEdits(fs.readFileSync(file, 'utf8'))));
		filterFilesByExt(baseDir, 'ts').forEach((file) =>
			applyEdits(
				file,
				getInlineTemplates(file, fs.readFileSync(file, 'utf8')).flatMap((template) => toFileEdits(template, this.getTemplateEdits(template.text))),
			),
		);
	}

	/** Edits the slots of the direct children of the tag only, because other elements may have a slot of the same name. */
	private getTemplateEdits(content: string): Edit[] {
		return findChildren(content, this.tag).flatMap(({ attributes, attributesStart }) =>
			Array.from(attributes.matchAll(this.regExpQuotationMarks), ({ 0: match, index }) => ({
				start: attributesStart + index,
				end: attributesStart + index + match.length,
				text: `${this.slotAttributeName}="${this.newSlotName}"`,
			})),
		);
	}
}
