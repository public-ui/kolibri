import { MARKUP_EXTENSIONS } from '../../../../types';
import { isTagKebabCaseRegExp, logAndCreateError } from '../../../shares/reuse';
import { editTags, findAttributes, removeAttribute, replaceAttribute, Tag, TagAttribute } from '../../../shares/tags';
import { AbstractTask } from '../../abstract-task';

/**
 * The components ignore a message with an empty description and keep the one before, so an error without a text
 * has to reset the message.
 */
const toMsgExpression = (error: string, quotationMark: string): string => {
	const condition = /^[\w$.?]+$/.test(error) ? error : `(${error})`;
	return `${condition} ? { _type: ${quotationMark}error${quotationMark}, _description: ${error} } : undefined`;
};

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
				if (error.text === '') {
					return [removeAttribute(error)];
				}
				const msg = this.getMsg(tag, error);
				return msg === undefined ? [] : [replaceAttribute(tag, error, '_msg', msg)];
			}),
		);
	}

	private getMsg({ isComponent, jsx }: Tag, { binding, text, value }: TagAttribute): string | undefined {
		if (value === undefined) {
			return undefined;
		}
		if (jsx && isComponent) {
			return text === undefined ? `{${toMsgExpression(value, "'")}}` : `{{ _type: 'error', _description: ${quote(text)} }}`;
		}
		if (binding === 'angular-attribute') {
			// An attribute takes no object, but a text is an error message, too. Without a text, `null` removes the attribute.
			return value.includes('"') ? `'(${value}) || null'` : `"(${value}) || null"`;
		}
		if (binding) {
			return value.includes('"') ? `'${toMsgExpression(value, '"')}'` : `"${toMsgExpression(value, "'")}"`;
		}
		return text === undefined ? undefined : `'${JSON.stringify({ _type: 'error', _description: text }).replace(/'/g, '&#39;')}'`;
	}
}
