import { MARKUP_EXTENSIONS } from '../../../../types';
import { editTags, findAttribute, removeAttribute, replaceAttribute } from '../../../shares/tags';
import { AbstractTask } from '../../abstract-task';

export class RefactorPropertyIconAlign extends AbstractTask {
	private tag: string;

	private constructor(tag: string) {
		super(`refactor-property-icon-align`, `Refactor property "_icon-align" - integrate in "_icons" property`, MARKUP_EXTENSIONS, '^2'); //fixme revert version
		this.tag = tag;
	}

	public static getInstance(tag: string): RefactorPropertyIconAlign {
		const identifier = `${tag}-refactor-property-label-replace-false`;
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new RefactorPropertyIconAlign(tag));
		}
		return this.instances.get(identifier) as RefactorPropertyIconAlign;
	}

	public run(baseDir: string): void {
		editTags(baseDir, this.tag, (tag) => {
			const align = findAttribute(tag, '_icon-align');
			const icons = findAttribute(tag, '_icons');
			if (!align?.text || !icons?.text) {
				return [];
			}
			const value = `{ '${align.text}': '${icons.text}' }`;
			return [removeAttribute(align), replaceAttribute(tag, icons, '_icons', tag.jsx && tag.isComponent ? `{${value}}` : `"${value}"`)];
		});
	}
}
