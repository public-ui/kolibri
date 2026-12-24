import fs from 'fs';

import { MARKUP_EXTENSIONS } from '../../../../types';
import { filterFilesByExt, MODIFIED_FILES, POST_MESSAGES } from '../../../shares/reuse';
import { AbstractTask } from '../../abstract-task';

/**
 * Removes `_variant` from `_msg` and keeps the text of `_label`, which the target version does not show anymore: in
 * script files as a comment, in a JSON attribute as it is, because JSON has no comments and the component ignores the key.
 */
export class RemoveMsgPropsTask extends AbstractTask {
	private constructor(identifier: string, versionRange: string) {
		super(identifier, 'Remove _variant and comment out _label in _msg', MARKUP_EXTENSIONS, versionRange);
	}

	public static getInstance(versionRange: string): RemoveMsgPropsTask {
		const identifier = 'remove-msg-props';
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new RemoveMsgPropsTask(identifier, versionRange));
		}
		return this.instances.get(identifier) as RemoveMsgPropsTask;
	}

	public run(baseDir: string): void {
		let hasLabels = false;
		filterFilesByExt(baseDir, MARKUP_EXTENSIONS).forEach((file) => {
			const content = fs.readFileSync(file, 'utf8');
			let newContent = content;

			newContent = newContent.replace(/_msg=\{\{([\s\S]*?)\}\}/g, (_match: string, body: string) => {
				const updated: string = String(body)
					.replace(/,?\s*_variant:\s*[^,}]+/g, '')
					.replace(/,\s*}/g, ' }')
					.replace(/\{\s*,/g, '{ ')
					.replace(/(?<!\/\* )(_label:\s*[^,}]*[^,}\s])\s*,?\s*/g, (_match: string, label: string) => {
						hasLabels = true;
						return `/* ${label}, */ `;
					});
				return `_msg={{${updated}}}`;
			});

			newContent = newContent.replace(/_msg=('([^']*)'|"([^"]*)")/g, (match: string, _p0: string, single: string, dbl: string) => {
				const quote = single !== undefined ? "'" : '"';
				const json = single ?? dbl;
				try {
					const obj = JSON.parse(json) as Record<string, unknown>;
					hasLabels ||= '_label' in obj;
					delete (obj as { _variant?: unknown })._variant;
					return `_msg=${quote}${JSON.stringify(obj)}${quote}`;
				} catch {
					return match;
				}
			});

			if (content !== newContent) {
				fs.writeFileSync(file, newContent);
				MODIFIED_FILES.add(file);
			}
		});
		if (hasLabels) {
			POST_MESSAGES.add({
				message:
					'The "_label" of "_msg" is not shown since version 4. It was kept as a comment or, in JSON attributes, as it is. Decide where the application shows the text and delete it from "_msg".',
				type: 'warn',
			});
		}
	}
}
