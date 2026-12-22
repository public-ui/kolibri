import fs from 'fs';

import { MARKUP_EXTENSIONS } from '../../../../types';
import { filterFilesByExt, MODIFIED_FILES } from '../../../shares/reuse';
import { AbstractTask } from '../../abstract-task';

/**
 * Removes `_allowMarkdown`, because the info popover content renders as markdown without the
 * property since v5. Plain text is backward-compatible with markdown, so no user content changes
 * with the removal.
 */
export class RemoveAllowMarkdownTask extends AbstractTask {
	private constructor(identifier: string, versionRange: string) {
		super(identifier, 'Remove _allowMarkdown, because the popover content renders as markdown without the property', MARKUP_EXTENSIONS, versionRange);
	}

	/** The property existed in v4 only, so the task excludes projects that already migrated beyond it. */
	public static getInstance(versionRange: string): RemoveAllowMarkdownTask {
		const identifier = 'remove-allow-markdown';
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new RemoveAllowMarkdownTask(identifier, versionRange));
		}
		return this.instances.get(identifier) as RemoveAllowMarkdownTask;
	}

	public run(baseDir: string): void {
		filterFilesByExt(baseDir, MARKUP_EXTENSIONS).forEach((file) => {
			const content = fs.readFileSync(file, 'utf8');
			const newContent = content
				// The attribute, should a project have used one of the form fields that carried it.
				.replace(/\s*_allowMarkdown=\{[^}]*\}/g, '')
				.replace(/\s*_allowMarkdown="[^"]*"/g, '')
				.replace(/_allowMarkdown(?=[\s/>])\s*/g, '')
				// The object entry inside `_infoPopover` and every other object literal.
				.replace(/\s*_allowMarkdown:\s*[^,\n}]+,?/g, '')
				// The entry of a JSON attribute value, e.g. `_infoPopover='{"_allowMarkdown":true}'`.
				.replace(/,\s*"_allowMarkdown":\s*(?:true|false)|"_allowMarkdown":\s*(?:true|false)\s*,\s*/g, '');
			if (content !== newContent) {
				fs.writeFileSync(file, newContent);
				MODIFIED_FILES.add(file);
			}
		});
	}
}
