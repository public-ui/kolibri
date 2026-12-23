import { MARKUP_EXTENSIONS } from '../../../../types';
import { isTagKebabCaseRegExp, logAndCreateError } from '../../../shares/reuse';
import { editTags, findAttributes, replaceAttribute, Tag, TagAttribute } from '../../../shares/tags';
import { AbstractTask } from '../../abstract-task';

const quote = (text: string): string => `'${text.replace(/['\\]/g, '\\$&')}'`;

export class RefactorPropertyErrorToMsg extends AbstractTask {
	private constructor(
		identifier: string,
		private readonly tag: string,
		versionRange: string,
	) {
		super(identifier, `Refactor property "_error" to "_msg" of "${tag}" component`, MARKUP_EXTENSIONS, versionRange);

		if (!isTagKebabCaseRegExp.test(tag)) {
			throw logAndCreateError(`Tag "${tag}" is not in kebab case.`);
		}
	}

	public static getInstance(tag: string, versionRange: string): RefactorPropertyErrorToMsg {
		const identifier = `${tag}-refactor-property-error-to-msg`;

		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new RefactorPropertyErrorToMsg(identifier, tag, versionRange));
		}
		return this.instances.get(identifier) as RefactorPropertyErrorToMsg;
	}

	public run(baseDir: string): void {
		editTags(baseDir, this.tag, (tag) =>
			findAttributes(tag, '_error').flatMap((error) => {
				const msg = this.getMsg(tag, error);
				return msg === undefined ? [] : [replaceAttribute(error, `_msg=${msg}`)];
			}),
		);
	}

	private getMsg({ isComponent, jsx }: Tag, { isBinding, text, value }: TagAttribute): string | undefined {
		if (value === undefined) {
			return undefined;
		}
		if (jsx && isComponent) {
			return `{{ _type: 'error', _description: ${text === undefined ? value : quote(text)} }}`;
		}
		if (isBinding) {
			return value.includes('"') ? `'{ _type: "error", _description: ${value} }'` : `"{ _type: 'error', _description: ${value} }"`;
		}
		return text === undefined ? undefined : `'${JSON.stringify({ _type: 'error', _description: text }).replace(/'/g, '&#39;')}'`;
	}
}
